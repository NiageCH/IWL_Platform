import { dominioDe } from "@/lib/enlaces";
import { clienteServidor } from "@/lib/supabase/servidor";
import { nombreCompleto } from "@/lib/etiquetas";
import type { DatosFiltro } from "@/components/vistas/filtro";
import type { Filtro } from "@/lib/candidatura-nueva";
import { PASOS_DE_DESCARTE, type EstadoCandidatura } from "@/lib/embudo";

/**
 * El embudo de selección.
 *
 * Quién ve qué lo decide RLS: estas tablas solo las lee IWL. Aquí no hay
 * ninguna comprobación de permisos, igual que en el resto de `lib/datos`.
 */

export async function leerEmbudo() {
  const supabase = await clienteServidor();

  const { data: candidaturas } = await supabase
    .from("embudo_candidaturas")
    .select("*")
    .order("updated_at", { ascending: false });

  /*
   * Lo del filtro (REVISION, 22 nov) no está en la vista: el «¿Cuál?» de
   * un sector de fuera y en qué quedó el filtro, para la lista.
   */
  const ids = (candidaturas ?? []).map((c) => c.id!).filter(Boolean);
  const { data: filtros } = ids.length
    ? await supabase.from("candidaturas").select("id, sector_otro, filtro").in("id", ids)
    : { data: [] as { id: string; sector_otro: string | null; filtro: string | null }[] };
  const deFiltro = new Map((filtros ?? []).map((f) => [f.id, f]));
  /*
   * El NDA va como dato en cada fila, no como paso (REVISION, 23 dic):
   * cuándo lo aceptó y si hay PDF que abrir.
   */
  const { data: ndas } = ids.length
    ? await supabase.from("nda_firmas").select("candidatura_id, firmado_at, documento_id, evidencia_url").in("candidatura_id", ids)
    : { data: [] as { candidatura_id: string; firmado_at: string | null; documento_id: string | null; evidencia_url: string | null }[] };
  const deNda = new Map((ndas ?? []).map((n) => [n.candidatura_id, n]));
  /*
   * Las de una compañía cerrada salen del embudo (bloque 8): cerrada, solo
   * la ve dirección, en el Histórico. Para el equipo la compañía ya no se
   * lee, así que no aparece; para dirección se mira su cierre.
   */
  const companias = [...new Set((candidaturas ?? []).map((c) => c.company_id).filter((x): x is string => Boolean(x)))];
  const { data: vivas } = companias.length
    ? await supabase.from("companies").select("id, cierre").in("id", companias)
    : { data: [] as { id: string; cierre: string | null }[] };
  const sinCerrar = new Set((vivas ?? []).filter((c) => !c.cierre).map((c) => c.id));
  const filas = (candidaturas ?? []).filter((c) => !c.company_id || sinCerrar.has(c.company_id)).map((c) => {
    const f = deFiltro.get(c.id!);
    const n = deNda.get(c.id!);
    return {
      ...c,
      nda: n?.firmado_at ? { aceptado: n.firmado_at, pdf: Boolean(n.documento_id || n.evidencia_url) } : null,
      sector: c.sector === "Otro" && f?.sector_otro ? `Otro: ${f.sector_otro}` : c.sector,
      filtro: (f?.filtro ?? null) as Filtro | null,
    };
  });

  /*
   * Las de demostración se ven pero no cuentan, igual que Marea en la
   * cartera. Las listas llevan todas; cada número sale de `reales`.
   */
  const reales = filas.filter((f) => !f.is_demo);
  /*
   * Las que aceptaron el NDA y no han enviado no son candidaturas todavía:
   * van en su línea, fuera del recorrido y de los totales (REVISION, 23 dic).
   */
  const sinEnviar = (f: (typeof filas)[number]) => f.estado === "borrador";
  const abierta = (f: (typeof filas)[number]) =>
    f.estado !== "firmada" && f.estado !== "descartada" && !sinEnviar(f);

  /*
   * El reparto por paso.
   *
   * Se cuenta aquí y no con una consulta de agregado porque las filas ya
   * están pedidas: una segunda consulta para contar lo que ya tenemos en
   * memoria es un viaje de ida y vuelta por nada.
   */
  const porPaso = new Map<EstadoCandidatura, number>();
  for (const f of reales) {
    if (!f.estado || sinEnviar(f)) continue;
    porPaso.set(f.estado, (porPaso.get(f.estado) ?? 0) + 1);
  }

  const abiertas = filas.filter(abierta);
  const firmadas = filas.filter((f) => f.estado === "firmada");
  const descartadas = filas.filter((f) => f.estado === "descartada");

  const cuentas = {
    abiertas: reales.filter(abierta).length,
    firmadas: reales.filter((f) => f.estado === "firmada").length,
    descartadas: reales.filter((f) => f.estado === "descartada").length,
  };

  /*
   * Dónde se cae la gente.
   *
   * Es la pregunta que de verdad cambia un proceso: si la mitad se descarta
   * antes del comité, el problema está en lo que se pide al presentarse, no
   * en el comité.
   */
  const descartesPorPaso = PASOS_DE_DESCARTE.map((p) => ({
    paso: p.codigo,
    nombre: p.nombre,
    cuenta: reales.filter(
      (d) => d.estado === "descartada" && d.descartada_desde === p.codigo,
    ).length,
  })).filter((d) => d.cuenta > 0);

  return {
    todas: filas,
    abiertas,
    sinEnviar: filas.filter(sinEnviar),
    cuentaSinEnviar: reales.filter(sinEnviar).length,
    firmadas,
    descartadas,
    /** Para los números: sin las de demostración */
    cuentas,
    porPaso,
    descartesPorPaso,
    /*
     * De cada cien que se presentan, cuántas firman. Con menos de cinco
     * cerradas no se enseña: una proporción sobre tres candidaturas no es
     * una proporción, es una anécdota.
     */
    conversion:
      cuentas.firmadas + cuentas.descartadas >= 5
        ? (cuentas.firmadas / (cuentas.firmadas + cuentas.descartadas)) * 100
        : null,
  };
}

export async function leerCandidatura(id: string) {
  const supabase = await clienteServidor();

  const { data: candidatura } = await supabase
    .from("embudo_candidaturas")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!candidatura) return null;

  const [enlaces, eventos, peticiones, documentos] = await Promise.all([
    supabase
      .from("candidatura_enlaces")
      .select("*")
      .eq("candidatura_id", id)
      .order("created_at"),
    supabase
      .from("candidatura_eventos")
      .select("*")
      .eq("candidatura_id", id)
      .order("ocurrido_on", { ascending: false })
      .order("created_at", { ascending: false }),
    // Lo que se le ha pedido, y cuánto ha entregado de cada cosa
    supabase
      .from("candidatura_entregas")
      .select("*")
      .eq("candidatura_id", id)
      .order("orden"),
    supabase
      .from("candidatura_documentos")
      .select("*")
      .eq("candidatura_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const listaPeticiones = peticiones.data ?? [];
  const obligatorias = listaPeticiones.filter((p) => p.obligatoria);

  return {
    candidatura,
    enlaces: enlaces.data ?? [],
    eventos: eventos.data ?? [],
    peticiones: listaPeticiones,
    documentos: documentos.data ?? [],
    /*
     * Cuánto lleva entregado de lo obligatorio. Es el número que se mira
     * mientras dura un due diligence, y por eso se calcula aquí y no en la
     * pantalla: si lo calculara cada vista, acabarían discrepando.
     */
    avance:
      obligatorias.length === 0
        ? null
        : {
            cumplidas: obligatorias.filter((p) => (p.documentos ?? 0) > 0).length,
            total: obligatorias.length,
          },
  };
}

/**
 * Cada cohorte con su convocatoria: si está marcada y si de verdad admite
 * candidaturas. `admite` sale de la misma regla que la página pública
 * (`app.admite_candidaturas`); el Embudo no decide por su cuenta (REVISION,
 * 21 dic).
 */
export async function leerConvocatorias() {
  const supabase = await clienteServidor();
  const { data } = await supabase.rpc("estado_convocatorias");
  return data ?? [];
}

/**
 * Lo que ve /presentarse, leído con la misma función que usa ella. Es la
 * comprobación de después de guardar: no lo que dice el formulario, sino lo
 * que va a leer quien abra el enlace.
 */
export async function convocatoriaPublica() {
  const supabase = await clienteServidor();
  const { data } = await supabase.rpc("convocatoria_abierta");
  return data?.[0] ?? null;
}

/** Las cohortes a las que se puede adscribir una candidatura */
export async function leerCohortes() {
  const supabase = await clienteServidor();
  const { data } = await supabase
    .from("cohorts")
    .select("id, name, convocatoria_abierta, convocatoria_cierra")
    .order("start_date", { ascending: false });
  return data ?? [];
}

/**
 * El filtro de una candidatura y lo que lo decide (REVISION, 22 nov). Nulo
 * en las de antes del 22 nov, que no pasaron por él.
 */
export async function leerFiltro(id: string): Promise<DatosFiltro | null> {
  const supabase = await clienteServidor();
  const { data: c } = await supabase
    .from("candidaturas")
    .select(
      "id, filtro, filtro_motivo, sector, sector_otro, socios, liderazgo_femenino_pct, recomendacion, filtro_decision_motivo, prueba:candidatura_documentos!candidaturas_prueba_documento_id_fkey(id, nombre), demo:candidatura_enlaces!candidaturas_prueba_enlace_id_fkey(id, url), recomienda:profiles!candidaturas_recomendada_por_fkey(id, full_name, last_name), decide:profiles!candidaturas_filtro_decidido_por_fkey(full_name, last_name)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!c?.filtro) return null;
  const recomienda = c.recomienda as unknown as { id: string; full_name: string | null; last_name: string | null } | null;
  const decide = c.decide as unknown as { full_name: string | null; last_name: string | null } | null;
  return {
    candidaturaId: c.id,
    filtro: c.filtro as Filtro,
    motivo: c.filtro_motivo,
    sector: c.sector,
    sectorOtro: c.sector_otro,
    socios: (c.socios ?? []) as unknown as DatosFiltro["socios"],
    mujeresPct: c.liderazgo_femenino_pct === null ? null : Number(c.liderazgo_femenino_pct),
    prueba: (c.prueba as unknown as { nombre: string } | null)?.nombre ?? null,
    pruebaId: (c.prueba as unknown as { id: string } | null)?.id ?? null,
    demo: c.demo ? { id: c.demo.id, dominio: dominioDe(c.demo.url) } : null,
    recomendadaPor: recomienda ? { id: recomienda.id, nombre: nombreCompleto(recomienda.full_name, recomienda.last_name) } : null,
    recomendacion: c.recomendacion,
    decision: c.filtro_decision_motivo
      ? { quien: decide ? nombreCompleto(decide.full_name, decide.last_name) || null : null, motivo: c.filtro_decision_motivo }
      : null,
  };
}

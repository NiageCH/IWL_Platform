import type { TipoAdjunto } from "@/lib/adjuntos-candidatura";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { nombreCompleto, nombrePersona } from "@/lib/etiquetas";
import { clienteServidor } from "@/lib/supabase/servidor";
import { estadoTope, pasoEntrada, type Seleccion } from "@/lib/entrada";
import { revisionDe, type Estadio } from "@/lib/estadios";
import { tramosDeLaLista } from "@/lib/tramos";
import { firmarLogos } from "@/lib/datos/logos";

/** El acta de selección de una preseleccionada, la última que se redactó */
export interface SeleccionLeida {
  actaId: string;
  decision: "entra" | "no_entra";
  fecha: string;
  cerrada: boolean;
  faltaban: number;
  advertencia: string | null;
  motivo: string | null;
}

/**
 * Lo que IWL necesita de una preseleccionada: cómo va su comité de
 * selección, cuánto le falta para él, y la candidatura de la que viene,
 * para el mensaje y para volver a ella. Las actas son de IWL por RLS: a
 * una fundadora le llega vacío.
 */
export const leerEntrada = cache(async (companyId: string) => {
  const supabase = await clienteServidor();
  const { data: c } = await supabase
    .from("candidaturas")
    .select("id, estado, contacto_nombre, contacto_email, descartada_motivo, descartada_mensaje, descartada_at")
    .eq("company_id", companyId)
    .maybeSingle();

  const [{ data: actas }, { data: pendientes }, { count: mensajes }] = await Promise.all([
    c
      ? supabase
          .from("comite_actas")
          .select("id, decision, fecha, cerrada_at, faltaban, advertencia_motivo, motivo, created_at")
          .eq("candidatura_id", c.id)
          .eq("tipo", "seleccion")
          .order("created_at", { ascending: false })
          .limit(1)
      : Promise.resolve({ data: [] as never[] }),
    supabase.rpc("pendientes_seleccion", { p_company: companyId }),
    c?.descartada_at
      ? supabase
          .from("correos")
          .select("id", { count: "exact", head: true })
          .eq("candidatura_id", c.id)
          .eq("evento", "descarte")
          .gte("created_at", c.descartada_at)
      : Promise.resolve({ count: 0 }),
  ]);

  const a = actas?.[0];
  const seleccion: SeleccionLeida | null = a
    ? {
        actaId: a.id,
        decision: a.decision as SeleccionLeida["decision"],
        fecha: a.fecha,
        cerrada: Boolean(a.cerrada_at),
        faltaban: a.faltaban ?? 0,
        advertencia: a.advertencia_motivo,
        motivo: a.motivo,
      }
    : null;

  return {
    seleccion,
    /** Lo que falta hoy para el comité de selección; null si no es de IWL */
    pendientes: typeof pendientes === "number" ? pendientes : null,
    candidatura: c
      ? {
          id: c.id,
          estado: c.estado,
          contacto: c.contacto_nombre ?? "",
          correo: c.contacto_email ?? "",
          descarte:
            c.estado === "descartada"
              ? { motivo: c.descartada_motivo ?? "", mensaje: c.descartada_mensaje, cuando: c.descartada_at, mensajeApuntado: (mensajes ?? 0) > 0 }
              : null,
        }
      : null,
  };
});

/** Lo que el mentor ve de la candidatura en entrada (`ficha_entrada`, REVISION 23 nov) */
export interface FichaEntrada {
  nombre: string;
  sector: string | null;
  sector_otro: string | null;
  one_liner: string | null;
  web: string | null;
  pais: string | null;
  estadio_declarado: Estadio | null;
  socios: Array<{ nombre: string; pct: number; mujer: boolean }>;
  equipo_personas: number | null;
  prueba: string | null;
  prueba_ruta: string | null;
  /**
   * La prueba se abre por su id al pulsar, con `abrir_documento_candidatura`,
   * que deja constancia de quién la abrió (REVISION, 23 dic). Antes se
   * firmaba la ruta al pintar la ficha, sin rastro.
   */
  prueba_id: string | null;
  /** El enlace a una demo, si lo mandó como prueba */
  demo: { id: string; dominio: string } | null;
  /** Lo demás que adjuntó ella: deck, business plan y otros */
  adjuntos: Array<{ id: string; nombre: string; tipo: TipoAdjunto }>;
  comite: { fecha: string; decision: string; estadio: Estadio | null; estadio_propuesto: Estadio | null } | null;
}

export async function leerFichaEntrada(companyId: string): Promise<FichaEntrada | null> {
  const supabase = await clienteServidor();
  const { data, error } = await supabase.rpc("ficha_entrada", { p_company: companyId });
  if (error || !data) return null;
  const ficha = data as unknown as FichaEntrada;
  return { ...ficha, adjuntos: ficha.adjuntos ?? [] };
}

/** El mentor principal de una compañía, para enseñarlo en la decisión */
export async function leerMentorPrincipal(companyId: string): Promise<{ id: string; nombre: string } | null> {
  const supabase = await clienteServidor();
  const { data } = await supabase
    .from("company_members")
    .select("profile_id, profiles(full_name, last_name, email)")
    .eq("company_id", companyId)
    .eq("member_role", "mentor_principal")
    .limit(1)
    .maybeSingle();
  if (!data) return null;
  const p = data.profiles as unknown as { full_name: string | null; last_name: string | null; email: string | null } | null;
  return { id: data.profile_id, nombre: p ? nombrePersona(p) : "Mentor" };
}

export interface FilaEntrada {
  id: string;
  nombre: string;
  slug: string;
  logo: string | null;
  estadio: Estadio | null;
  dias: number;
  paso: ReturnType<typeof pasoEntrada>;
  /** Lo que cuenta para el comité de selección: en idea, el diagnóstico; en el resto, el due diligence */
  hechos: number;
  total: number;
  seleccion: Seleccion;
  /** El diagnóstico (idea): reunión celebrada, ficha completa, situación confirmada */
  diagnostico: { reunion: boolean; ficha: boolean; situacion: boolean };
  candidaturaId: string | null;
  /** A quién recordar: la fundadora con cuenta, si la hay */
  fundadora: { id: string; nombre: string; correo: string | null } | null;
  /** En idea, si ha pasado el tope de la preselección */
  tope: "atencion" | "vencido" | null;
}

/**
 * Las preseleccionadas, para su lista del Embudo y el bloque de la mentora
 * en la Cartera.
 *
 * Con la sesión: IWL las ve todas; una mentora, las suyas, porque es de su
 * compañía. Las archivadas —descartadas— no están: ya no esperan nada.
 * El comité de selección sale de las actas, que solo lee IWL: a la mentora
 * le llegan todas «sin convocar», y su bloque no lo enseña.
 */
export const leerEnEntrada = cache(async (): Promise<FilaEntrada[]> =>
  leerEnEntradaCon(await clienteServidor(), { logos: true }),
);

/**
 * Lo mismo con el cliente que se le pase: el resumen diario la lee con la
 * clave de servicio, sin persona detrás, y no necesita logos.
 */
export async function leerEnEntradaCon(
  supabase: SupabaseClient<Database>,
  { logos: conLogos }: { logos: boolean },
): Promise<FilaEntrada[]> {
  const { data: companias } = await supabase
    .from("companies")
    .select("id, name, slug, logo_path, entry_state, created_at, sector, one_liner, situacion_societaria, situacion_confirmada_at")
    .eq("tramo", "entrada")
    .is("archived_at", null)
    .order("created_at");
  if (!companias?.length) return [];

  const ids = companias.map((c) => c.id);
  const [puntos, respuestas, hitosDiagnostico, anexos, candidaturas, miembros, ajuste] = await Promise.all([
    supabase.from("dd_items").select("company_id, status").in("company_id", ids).eq("is_required", true),
    supabase.from("entry_checks").select("company_id, template_milestone_id, answer, verification").in("company_id", ids),
    // Los hitos del diagnóstico: los fundamentales del tramo 1, como cuenta la base
    supabase
      .from("roadmap_template_milestones")
      .select("id, roadmap_template_stages!inner(tramo, roadmap_templates!inner(code))")
      .eq("fundamental", true)
      .is("retired_at", null)
      .eq("roadmap_template_stages.roadmap_templates.code", "hoja_iwl")
      .in("roadmap_template_stages.tramo", tramosDeLaLista("idea")),
    supabase.from("annexes").select("company_id, status, version").in("company_id", ids).order("version", { ascending: false }),
    supabase.from("candidaturas").select("id, company_id").in("company_id", ids),
    supabase
      .from("company_members")
      .select("company_id, profile_id, profiles ( full_name, last_name, email )")
      .in("company_id", ids)
      .eq("member_role", "fundadora"),
    supabase.from("platform_settings").select("value").eq("key", "entrada_tope_diagnostico_dias").maybeSingle(),
  ]);
  const tope = typeof ajuste.data?.value === "number" ? ajuste.data.value : 14;
  const diagnostico = new Set((hitosDiagnostico.data ?? []).map((h) => h.id));

  const idsCandidatura = (candidaturas.data ?? []).map((c) => c.id);
  const [{ data: reuniones }, { data: actas }] = idsCandidatura.length
    ? await Promise.all([
        supabase
          .from("candidatura_reuniones")
          .select("candidatura_id")
          .in("candidatura_id", idsCandidatura)
          .not("celebrada_on", "is", null),
        supabase
          .from("comite_actas")
          .select("candidatura_id, decision, cerrada_at")
          .in("candidatura_id", idsCandidatura)
          .eq("tipo", "seleccion"),
      ])
    : [{ data: [] as { candidatura_id: string }[] }, { data: [] as { candidatura_id: string; decision: string; cerrada_at: string | null }[] }];

  const logos = conLogos ? await firmarLogos(companias.map((c) => c.logo_path)) : new Map<string, string>();
  const hoy = Date.now();
  return companias.map((c) => {
    const estadio = c.entry_state as Estadio | null;
    let hechos: number;
    let total: number;
    if (revisionDe(estadio) === "due_diligence") {
      const suyos = (puntos.data ?? []).filter((p) => p.company_id === c.id && p.status !== "no_aplica");
      hechos = suyos.filter((p) => p.status === "validado").length;
      total = suyos.length;
    } else {
      // Un «todavía no» es una respuesta; un «ya lo tenemos», cuando se verifica
      total = diagnostico.size;
      hechos = (respuestas.data ?? []).filter(
        (r) => r.company_id === c.id && diagnostico.has(r.template_milestone_id) && (r.answer === "no" || r.verification === "verificado"),
      ).length;
    }

    const anexo = (anexos.data ?? []).find((a) => a.company_id === c.id)?.status ?? null;
    const candidatura = (candidaturas.data ?? []).find((x) => x.company_id === c.id) ?? null;
    const suyas = (actas ?? []).filter((a) => a.candidatura_id === candidatura?.id);
    const seleccion: Seleccion = suyas.some((a) => a.cerrada_at && a.decision === "entra")
      ? "entra"
      : suyas.some((a) => !a.cerrada_at)
        ? "convocado"
        : "sin_convocar";
    const m = (miembros.data ?? []).find((x) => x.company_id === c.id);
    const perfil = m?.profiles as unknown as { full_name: string | null; last_name: string | null; email: string | null } | null;
    const dias = Math.max(0, Math.floor((hoy - new Date(c.created_at).getTime()) / 86_400_000));

    return {
      id: c.id,
      nombre: c.name,
      slug: c.slug,
      logo: c.logo_path ? (logos.get(c.logo_path) ?? null) : null,
      estadio,
      dias,
      tope: estadoTope(estadio, dias, tope),
      paso: pasoEntrada({
        estadio,
        situacionDicha: Boolean(c.situacion_societaria),
        situacionConfirmada: Boolean(c.situacion_confirmada_at),
        hechos,
        total,
        seleccion,
        anexo,
      }),
      hechos,
      total,
      seleccion,
      diagnostico: {
        reunion: Boolean(candidatura && (reuniones ?? []).some((r) => r.candidatura_id === candidatura.id)),
        ficha: Boolean(c.sector && c.one_liner),
        situacion: Boolean(c.situacion_confirmada_at),
      },
      candidaturaId: candidatura?.id ?? null,
      fundadora: m
        ? { id: m.profile_id, nombre: perfil ? nombreCompleto(perfil.full_name, perfil.last_name) || perfil.email || "" : "", correo: perfil?.email ?? null }
        : null,
    };
  });
}

/** Una preseleccionada que espera algo de IWL o de dirección */
export interface PorHacer {
  slug: string;
  nombre: string;
  /** Qué pasó: por qué toca ahora */
  paso: string;
  dias: number;
  tope: "atencion" | "vencido" | null;
}

/**
 * «Convocar el comité de selección», el aviso que se calcula: lo que cuenta
 * está completo y no hay acta. En idea, también cuando ha pasado el tope
 * sin terminar el diagnóstico, y lo lleva dicho (REVISION, 19 nov): con lo
 * que falta, dirección lo convoca con su motivo. No se guarda: sale del estado, y desaparece en cuanto se
 * redacta el acta o se descarta.
 */
export function porConvocar(filas: FilaEntrada[]): PorHacer[] {
  return filas
    // Pasado el tope también, con el diagnóstico a medias: dirección lo puede convocar con su motivo
    .filter((f) => f.paso.texto === "Convocar el comité de selección" || (f.tope && f.seleccion === "sin_convocar"))
    .map((f) => ({
      slug: f.slug,
      nombre: f.nombre,
      dias: f.dias,
      tope: f.tope,
      paso:
        revisionDe(f.estadio) === "due_diligence"
          ? `${f.nombre} está lista para el comité de selección: todo el due diligence obligatorio validado (${f.hechos} de ${f.total})`
          : f.tope
            ? `${f.nombre} lleva ${f.dias} días preseleccionada sin Acuerdo`
            : `${f.nombre} está lista para el comité de selección: el diagnóstico, revisado (${f.hechos} de ${f.total})`,
    }));
}

/**
 * «Proponerle el Acuerdo», el otro aviso que se calcula (REVISION, 20 nov):
 * el comité de selección ha dicho que entra y no hay Anexo propuesto. Va a
 * dirección, y desaparece en cuanto se le propone o se la descarta.
 */
export function porProponer(filas: FilaEntrada[]): PorHacer[] {
  return filas
    .filter((f) => f.paso.texto === "Proponerle el Acuerdo")
    .map((f) => ({
      slug: f.slug,
      nombre: f.nombre,
      dias: f.dias,
      tope: f.tope,
      paso: `El comité de selección ha dicho que ${f.nombre} entra; falta proponerle el Acuerdo`,
    }));
}

/**
 * Las que esperan a dirección: convocar el comité de selección y proponer
 * el Acuerdo. Confirmar la situación y firmar el Acuerdo ya tienen su
 * aviso y no se cuentan dos veces; lo que espera a ella no cuenta.
 */
export const contarEntradaParaDireccion = cache(async (): Promise<number> => {
  const filas = await leerEnEntrada();
  return porConvocar(filas).length + porProponer(filas).length;
});

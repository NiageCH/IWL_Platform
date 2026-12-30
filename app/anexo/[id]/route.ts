import { clienteServidor, esIwl, personaActual } from "@/lib/supabase/servidor";
import { leerSeguimiento } from "@/lib/datos/hoja";
import { generarPdfAnexo, type DatosAnexoPdf, type TramoPdf } from "@/lib/anexo-pdf";
import { generarPdfAcuerdo } from "@/lib/acuerdo-pdf";
import { faltanPorFirmar } from "@/lib/acuerdo-texto";
import type { CopiaAnexo } from "@/lib/anexo-cambios";
import { plazoMaximoMeses } from "@/lib/tramos";
import type { Estadio } from "@/lib/estadios";

interface CopiaLeida {
  /** Solo si se leyó de las copias, no de una compañía cerrada */
  id?: string;
  compania: string;
  version: number;
  contenido: Record<string, unknown>;
}

const NOMBRES = { anexo: "AnexoPrograma", hoja: "HojaDeRuta" } as const;

/**
 * El Anexo de Programa en PDF (REVISION, 23 nov), con su sección I.
 *
 * Con la sesión de quien lo pide: si RLS no le deja leer el Anexo, no hay
 * PDF. Propuesto o firmado, sale de la copia que hizo la base en ese
 * momento; en borrador, de lo que hay hoy.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const persona = await personaActual();
  if (!persona) return new Response("Tu sesión ha caducado. Vuelve a entrar.", { status: 401 });

  const pedida = new URL(req.url).searchParams.get("parte");
  const parte = pedida === "hoja" ? "hoja" : "anexo";
  const supabase = await clienteServidor();
  if (pedida === "acuerdo") {
    // Lleva las firmas con su documento: para quien lo firma y para IWL
    if (persona.role !== "fundadora" && !esIwl(persona.role)) return noEstaElAcuerdo();
    return pdfDelAcuerdo(supabase, id);
  }
  const { data: anexo } = await supabase.from("annexes").select("*").eq("id", id).maybeSingle();
  if (!anexo) {
    // La fundadora de una compañía cerrada ya no la lee, pero conserva su
    // Anexo firmado (bloque 8): la base se lo da, tal como se firmó
    const { data: firmado } = await supabase.rpc("anexo_firmado_tras_cierre", { p_annex: id });
    if (!firmado) {
      // En borrador no ve el Anexo, pero sí lo último que se le propuso
      const propuesta = await ultimaPropuesta(supabase, id);
      if (propuesta) return pdfDeCopia(propuesta, "propuesto", parte);
    }
    if (!firmado) return new Response("Ese Anexo no está, o no lo puedes ver.", { status: 404 });
    return pdfDeCopia(firmado as unknown as CopiaLeida, "firmado", parte);
  }

  const { data: co } = await supabase
    .from("companies")
    .select("name, entry_state")
    .eq("id", anexo.company_id)
    .maybeSingle();
  const estadio = (co?.entry_state ?? null) as Estadio | null;

  const momento = anexo.status === "firmado" || anexo.status === "cerrado" ? "firmado" : anexo.status === "borrador" ? null : "propuesto";
  const { data: copia } = momento
    ? await supabase
        .from("anexo_versiones")
        .select("contenido")
        .eq("annex_id", id)
        .eq("momento", momento)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()
    : { data: null };
  const c = (copia?.contenido ?? null) as Record<string, unknown> | null;

  // La hoja de ruta: la congelada si la copia la lleva; si no, la de hoy
  let hoja = (c?.hoja_de_ruta as TramoPdf[] | undefined) ?? null;
  if (!hoja) {
    const seguimiento = await leerSeguimiento(anexo.company_id);
    hoja = seguimiento.tramos.map((t) => ({
      tramo: t.tramo,
      nombre: t.nombre,
      inicio: t.inicio,
      fin: t.fin,
      hitos: t.hitos.map((h) => ({
        titulo: h.titulo,
        criterio: null,
        fecha: h.fecha,
        fundamental: h.fundamental,
        de_tramo: h.deTramo,
        al_entrar: h.alEntrar,
      })),
    }));
  }

  const v = <T,>(clave: string, vivo: T): T => (c && clave in c ? (c[clave] as T) : vivo);
  const num = (x: unknown) => (x === null || x === undefined || x === "" ? null : Number(x));

  const datos: DatosAnexoPdf = {
    compania: co?.name ?? "Compañía",
    version: anexo.version,
    estado: anexo.status,
    origen: momento ?? "borrador",
    firmadoEl: v("signed_on", anexo.signed_on),
    duracionMeses: num(v("duration_months", anexo.duration_months)),
    inicio: v("starts_on", anexo.starts_on),
    fin: v("ends_on", anexo.ends_on),
    horas: num(v("committed_hours", anexo.committed_hours)),
    valorHoras: num(v("committed_hours_value", anexo.committed_hours_value)),
    financiacion: num(v("committed_cash", anexo.committed_cash)),
    equityPct: num(v("equity_pct", anexo.equity_pct)),
    otros: v("other_commitments", anexo.other_commitments),
    plazoMeses: num(v("plazo_meses", estadio ? plazoMaximoMeses(estadio) : null)),
    hoja,
  };

  const pdf = await generarPdfAnexo(datos, parte);
  return respuestaPdf(pdf, NOMBRES[parte], co?.name ?? "compania", anexo.version);
}

/** La copia de la última propuesta, con lo que RLS deja leer a quien la pide */
async function ultimaPropuesta(supabase: Awaited<ReturnType<typeof clienteServidor>>, annexId: string) {
  const { data } = await supabase
    .from("anexo_versiones")
    .select("id, contenido, companies ( name )")
    .eq("annex_id", annexId)
    .eq("momento", "propuesto")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data) return null;
  const contenido = data.contenido as Record<string, unknown>;
  const co = data.companies as unknown as { name: string } | null;
  return { id: data.id, compania: co?.name ?? "Compañía", version: Number(contenido.version ?? 1), contenido };
}

/** El PDF solo con una copia: la firmada, o la última propuesta mientras hay otra en borrador */
async function pdfDeCopia(
  f: CopiaLeida,
  momento: "firmado" | "propuesto",
  parte: "anexo" | "hoja",
) {
  const c = f.contenido;
  const num = (x: unknown) => (x === null || x === undefined || x === "" ? null : Number(x));
  const pdf = await generarPdfAnexo({
    compania: f.compania,
    version: f.version,
    estado: momento,
    origen: momento,
    firmadoEl: (c.signed_on as string | null) ?? null,
    duracionMeses: num(c.duration_months),
    inicio: (c.starts_on as string | null) ?? null,
    fin: (c.ends_on as string | null) ?? null,
    horas: num(c.committed_hours),
    valorHoras: num(c.committed_hours_value),
    financiacion: num(c.committed_cash),
    equityPct: num(c.equity_pct),
    otros: (c.other_commitments as string | null) ?? null,
    plazoMeses: num(c.plazo_meses),
    hoja: (c.hoja_de_ruta as TramoPdf[] | undefined) ?? [],
  }, parte);
  return respuestaPdf(pdf, NOMBRES[parte], f.compania, f.version);
}

const noEstaElAcuerdo = () => new Response("Ese Acuerdo no está, o no lo puedes ver.", { status: 404 });

/**
 * El Acuerdo de una propuesta, con sus firmas. De una compañía cerrada, la
 * copia firmada: quien firmó un contrato conserva el suyo.
 */
async function pdfDelAcuerdo(supabase: Awaited<ReturnType<typeof clienteServidor>>, annexId: string) {
  let copia: CopiaLeida | null = await ultimaPropuesta(supabase, annexId);
  if (!copia) {
    const { data } = await supabase.rpc("anexo_firmado_tras_cierre", { p_annex: annexId });
    copia = data as unknown as CopiaLeida | null;
  }
  const contenido = copia?.contenido as CopiaAnexo | undefined;
  if (!copia || !contenido?.acuerdo) return noEstaElAcuerdo();

  // Solo las de la última copia firmada: las de una propuesta retirada no cuentan
  const { data: todas } = await supabase.from("anexo_firmas").select("*").eq("annex_id", annexId).order("firmado_at");
  const version = copia.id ?? todas?.at(-1)?.version_id;
  const firmas = (todas ?? []).filter((f) => f.version_id === version);
  const { data: a } = await supabase.from("annexes").select("status").eq("id", annexId).maybeSingle();
  const cerrado = !copia.id || a?.status === "firmado" || a?.status === "cerrado";
  const pdf = await generarPdfAcuerdo({
    fuera: cerrado && !firmas.some((f) => f.parte === "iwl"),
    compania: copia.compania,
    acuerdo: contenido.acuerdo,
    firmas,
    faltan: faltanPorFirmar(contenido.firmantes, firmas),
    generado: new Date().toISOString(),
  });
  return respuestaPdf(pdf, "AcuerdoIncorporacion", copia.compania, copia.version);
}

function respuestaPdf(pdf: Uint8Array, documento: string, compania: string, version: number) {
  // Una cabecera solo admite ASCII: «Raíz» rompía la respuesta
  const nombre = `IWL_${documento}_${compania.normalize("NFD").replace(/[^A-Za-z0-9]+/g, "")}_v${version}.pdf`;
  return new Response(Buffer.from(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `inline; filename="${nombre}"`,
      "cache-control": "private, no-store",
    },
  });
}

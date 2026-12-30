import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { clienteServidor } from "@/lib/supabase/servidor";
import { avancePendiente, hitoQueVence, nombreMes } from "@/lib/le-toca";
import { faltanPorFirmar } from "@/lib/acuerdo-texto";
import type { CopiaAnexo } from "@/lib/anexo-cambios";
import { RUTA_PROPUESTA } from "@/lib/anexo-versiones";
import { fecha } from "@/lib/utils";

/**
 * Lo que le toca y no se guarda como aviso (REVISION, 20 nov): sale del
 * estado y desaparece en cuanto se hace. A ella, el avance del mes y los
 * hitos que vencen; al mentor principal, los hitos vencidos de sus
 * compañías.
 */

export interface TocaCalculado {
  clave: string;
  /** Para `data-aviso`, como los avisos guardados */
  tipo: "avance_mes" | "hito_por_vencer" | "hito_vencido" | "propuesta_acuerdo";
  texto: string;
  teToca: string;
  verbo: string;
  href: string;
  estado: "atencion" | "vencido";
}

function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Con sesión, desde una pantalla; con la clave de servicio, desde el
 * resumen diario, que no tiene persona detrás. Por eso cada lectura
 * admite el cliente.
 */
type Cliente = SupabaseClient<Database>;

async function diaDe(supabase: Cliente, clave: string, porDefecto: number): Promise<number> {
  const { data } = await supabase.from("platform_settings").select("value").eq("key", clave).maybeSingle();
  const dia = Number((data?.value as { dia?: unknown } | null)?.dia);
  return Number.isInteger(dia) && dia >= 1 && dia <= 28 ? dia : porDefecto;
}

async function diasAvanceCon(supabase: Cliente) {
  const [aviso, limite] = await Promise.all([
    diaDe(supabase, "avance_mes_dia_aviso", 25),
    diaDe(supabase, "update_mensual_dia_limite", 10),
  ]);
  return { aviso, limite };
}

export const leerDiasAvance = cache(async () => diasAvanceCon(await clienteServidor()));

/**
 * La propuesta de Acuerdo que espera su respuesta (REVISION, 30 dic). No se
 * va por leerla ni por comentarla: solo al aceptarla, o si IWL la retira. Y
 * aceptada con el Acuerdo dentro, le toca firmarla.
 * Los estados van dichos: el resumen diario lee con la clave de servicio,
 * que ve también los borradores.
 */
async function leerPropuestaPendiente(supabase: Cliente, companyId: string, personaId: string): Promise<TocaCalculado[]> {
  const { data: a } = await supabase
    .from("annexes")
    .select("id, status, propuesto_at")
    .eq("company_id", companyId)
    .in("status", ["propuesto", "comentado", "aceptado"])
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!a) return [];
  if (a.status === "aceptado") return leerFirmaPendiente(supabase, a.id, personaId);
  return [
    {
      // Con la fecha: una propuesta nueva vuelve a salir en el resumen
      clave: `propuesta-${a.id}-${a.propuesto_at}`,
      tipo: "propuesta_acuerdo",
      texto: "Revisa la propuesta de Acuerdo de IWL",
      teToca: "Te toca: leerla, comentarla si algo no te encaja y aceptarla",
      verbo: "Ver la propuesta",
      href: RUTA_PROPUESTA,
      estado: "atencion",
    },
  ];
}

/** Aceptada y con el texto del Acuerdo, falta su firma. Si ya firmó, no le toca nada */
async function leerFirmaPendiente(supabase: Cliente, annexId: string, personaId: string): Promise<TocaCalculado[]> {
  const { data: v } = await supabase
    .from("anexo_versiones")
    .select("id, contenido")
    .eq("annex_id", annexId)
    .eq("momento", "propuesto")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const copia = (v?.contenido ?? {}) as CopiaAnexo;
  if (!v || !copia.acuerdo) return [];
  const { data: firmas } = await supabase
    .from("anexo_firmas")
    .select("parte, nombre, calidad, profile_id")
    .eq("version_id", v.id);
  if (firmas?.some((f) => f.profile_id === personaId) || !faltanPorFirmar(copia.firmantes, firmas ?? []).length) return [];
  return [
    {
      clave: `firma-${v.id}`,
      tipo: "propuesta_acuerdo",
      texto: "Firma el Acuerdo con IWL",
      teToca: "Te toca: firmar la propuesta que has aceptado",
      verbo: "Firmar",
      href: RUTA_PROPUESTA,
      estado: "atencion",
    },
  ];
}

/** Lo de ella: la propuesta por responder y, con el Acuerdo firmado, su programa */
export async function leerLoQueLeToca(companyId: string, personaId: string, cliente?: Cliente): Promise<TocaCalculado[]> {
  const supabase = cliente ?? (await clienteServidor());
  const hoy = hoyISO();
  const [propuesta, { data: anexo }, { data: updates }, { data: hitos }, dias] = await Promise.all([
    leerPropuestaPendiente(supabase, companyId, personaId),
    supabase
      .from("annexes")
      .select("signed_on")
      .eq("company_id", companyId)
      .in("status", ["firmado", "cerrado"])
      .order("version")
      .limit(1)
      .maybeSingle(),
    supabase.from("monthly_updates").select("period").eq("company_id", companyId).in("status", ["entregado", "revisado"]),
    supabase
      .from("milestones")
      .select("id, title, status, due_date")
      .eq("company_id", companyId)
      .not("due_date", "is", null)
      .order("due_date"),
    cliente ? diasAvanceCon(cliente) : leerDiasAvance(),
  ]);
  if (!anexo?.signed_on) return propuesta;

  const lista: TocaCalculado[] = [...propuesta];
  const avance = avancePendiente({
    hoy,
    diaAviso: dias.aviso,
    diaLimite: dias.limite,
    cargados: new Set((updates ?? []).map((u) => u.period.slice(0, 7))),
    desde: anexo.signed_on,
  });
  if (avance) {
    const mes = nombreMes(avance.mes);
    lista.push({
      clave: `avance-${avance.mes}`,
      tipo: "avance_mes",
      texto: `Carga el avance de ${mes}${avance.estado === "vencido" ? ": ya pasó el plazo" : ""}`,
      teToca: "Te toca: cargar los KPI y contar el mes",
      verbo: "Cargar",
      href: "/proyecto/kpi#avance",
      estado: avance.estado,
    });
  }
  for (const h of hitos ?? []) {
    const estado = hitoQueVence({ estado: h.status, fecha: h.due_date }, hoy);
    if (!estado) continue;
    lista.push({
      clave: `hito-${h.id}`,
      tipo: estado === "vencido" ? "hito_vencido" : "hito_por_vencer",
      texto: `«${h.title}» ${estado === "vencido" ? "venció" : "vence"} el ${fecha(h.due_date!)}`,
      teToca: "Te toca: entregarlo con su evidencia",
      verbo: "Entregar",
      href: `/proyecto/ruta#hito-${h.id}`,
      estado,
    });
  }
  return lista;
}

/**
 * Los hitos vencidos sin entregar de las compañías que coordina quien
 * mira como mentor principal. RLS ya le da solo las suyas.
 */
export async function leerHitosVencidosDeMisCompanias(
  personaId: string,
  cliente?: Cliente,
): Promise<TocaCalculado[]> {
  const supabase = cliente ?? (await clienteServidor());
  const hoy = hoyISO();
  const { data: suyas } = await supabase
    .from("company_members")
    .select("company_id")
    .eq("profile_id", personaId)
    .eq("member_role", "mentor_principal");
  const ids = (suyas ?? []).map((c) => c.company_id);
  if (!ids.length) return [];
  const { data: hitos } = await supabase
    .from("milestones")
    .select("id, title, status, due_date, companies ( name, slug )")
    .in("company_id", ids)
    .lt("due_date", hoy)
    .not("status", "in", "(entregado,cumplido)")
    .order("due_date");
  return (hitos ?? []).map((h) => {
    const c = h.companies as unknown as { name: string; slug: string } | null;
    return {
      clave: `hito-${h.id}`,
      tipo: "hito_vencido" as const,
      texto: `«${h.title}», de ${c?.name ?? "una compañía"}, venció el ${fecha(h.due_date!)} sin entregar`,
      teToca: "Te toca: hablar con ella",
      verbo: "Ver el hito",
      href: `/cartera/${c?.slug ?? ""}/ruta#hito-${h.id}`,
      estado: "vencido" as const,
    };
  });
}

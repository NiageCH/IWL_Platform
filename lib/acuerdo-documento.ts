import type { SupabaseClient } from "@supabase/supabase-js";
import { generarPdfAcuerdo } from "@/lib/acuerdo-pdf";
import { faltanPorFirmar } from "@/lib/acuerdo-texto";
import type { CopiaAnexo } from "@/lib/anexo-cambios";
import type { Database } from "@/lib/supabase/database.types";

export interface CopiaLeida {
  /** Solo si se leyó de las copias, no de una compañía cerrada */
  id?: string;
  compania: string;
  version: number;
  contenido: Record<string, unknown>;
}

/** La copia de la última propuesta, con lo que RLS deja leer a quien la pide */
export async function ultimaPropuesta(supabase: SupabaseClient<Database>, annexId: string) {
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

/**
 * El Acuerdo de una propuesta, con sus firmas, en PDF. De una compañía
 * cerrada, la copia firmada: quien firmó un contrato conserva el suyo.
 *
 * Con el cliente que se le pase: el de sesión para descargarlo, y manda
 * RLS; el de servicio para adjuntarlo al correo de la contrafirma.
 */
export async function pdfDelAcuerdo(supabase: SupabaseClient<Database>, annexId: string) {
  let copia: CopiaLeida | null = await ultimaPropuesta(supabase, annexId);
  if (!copia) {
    const { data } = await supabase.rpc("anexo_firmado_tras_cierre", { p_annex: annexId });
    copia = data as unknown as CopiaLeida | null;
  }
  const contenido = copia?.contenido as CopiaAnexo | undefined;
  if (!copia || !contenido?.acuerdo) return null;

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
  return { pdf, compania: copia.compania, version: copia.version };
}

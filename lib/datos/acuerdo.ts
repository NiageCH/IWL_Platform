import type { FirmaAcuerdo } from "@/lib/acuerdo-texto";
import { clienteServidor } from "@/lib/supabase/servidor";

/** Las firmas de una copia. RLS se las da a las firmantes y a IWL */
export async function leerFirmasAcuerdo(versionId: string): Promise<FirmaAcuerdo[]> {
  const supabase = await clienteServidor();
  const { data } = await supabase
    .from("anexo_firmas")
    .select("id, version_id, parte, nombre, calidad, documento, cargo, correo, profile_id, contenido_hash, firmado_at, ip, ua")
    .eq("version_id", versionId)
    .order("firmado_at");
  return data ?? [];
}

export async function leerPlantillaAcuerdo() {
  const supabase = await clienteServidor();
  const { data } = await supabase
    .from("acuerdo_plantillas")
    .select("id, version, texto, hash, created_at")
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

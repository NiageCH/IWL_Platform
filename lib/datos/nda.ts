import { clienteServidor } from "@/lib/supabase/servidor";

export interface PlantillaNda {
  id: string;
  version: number;
  texto: string;
  hash: string;
  created_at: string;
  /** Nulo es la genérica; con valor, la versión propia de esa candidatura */
  candidatura_id: string | null;
}

const COLUMNAS_PLANTILLA = "id, version, texto, hash, created_at, candidatura_id";

/** La genérica más reciente: la que acepta quien se presenta */
export async function leerPlantillaVigente(): Promise<PlantillaNda | null> {
  const supabase = await clienteServidor();
  const { data } = await supabase
    .from("nda_plantillas")
    .select(COLUMNAS_PLANTILLA)
    .is("candidatura_id", null)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

/**
 * El NDA de una candidatura, si lo tiene. Los de antes del 22 nov van en
 * modo «firma», con su contrafirma o firmados fuera; los de hoy, «casilla».
 */
export async function leerNda(candidaturaId: string) {
  const supabase = await clienteServidor();
  const { data } = await supabase
    .from("nda_firmas")
    .select(
      "modo, firmante_nombre, firmado_at, contrafirmante_nombre, contrafirmado_at, texto_version, externo, evidencia_url, documento_id",
    )
    .eq("candidatura_id", candidaturaId)
    .maybeSingle();
  return data;
}

export type NdaFirmado = NonNullable<Awaited<ReturnType<typeof leerNda>>>;

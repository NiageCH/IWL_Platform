import type { CuentaAcceso } from "@/lib/acceso";
import { leerCorreos, type FilaCorreo } from "@/lib/datos/correos";
import { clienteServidor } from "@/lib/supabase/servidor";

export interface AccesoLeido {
  /** Nulo en un mentor, que no viene de una candidatura */
  candidaturaId: string | null;
  cuenta: CuentaAcceso | null;
  /** El último correo con su acceso, salga o no */
  correo: FilaCorreo | null;
}

/** El acceso de la persona de una candidatura. Con la sesión: es de IWL por RLS */
export async function leerAcceso(candidaturaId: string): Promise<AccesoLeido> {
  const supabase = await clienteServidor();
  const [{ data: c }, [correo]] = await Promise.all([
    supabase.from("candidaturas").select("profile_id").eq("id", candidaturaId).maybeSingle(),
    leerCorreos({ candidaturaId, evento: "acceso_dado" }),
  ]);
  const { data: p } = c?.profile_id
    ? await supabase
        .from("profiles")
        .select("created_at, primer_acceso_at, contrasena_cambiada_at")
        .eq("id", c.profile_id)
        .maybeSingle()
    : { data: null };
  return {
    candidaturaId,
    cuenta: c?.profile_id
      ? {
          creada: p?.created_at ?? null,
          primerAcceso: p?.primer_acceso_at ?? null,
          contrasenaCambiada: p?.contrasena_cambiada_at ?? null,
        }
      : null,
    correo: correo ?? null,
  };
}

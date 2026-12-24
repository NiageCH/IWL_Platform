import { cache } from "react";
import { clienteServidor } from "@/lib/supabase/servidor";
import type { Decision, TipoActa } from "@/lib/comite";
import type { Estadio } from "@/lib/estadios";
import { nombrePersona } from "@/lib/etiquetas";

/** Las personas de IWL, que son quienes pueden formar el comité */
export const leerPersonasIwl = cache(async () => {
  const supabase = await clienteServidor();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, last_name, email")
    .in("role", ["admin_iwl", "equipo_iwl"])
    .is("archived_at", null)
    .order("full_name");
  return (data ?? []).map((p) => ({ id: p.id, nombre: nombrePersona(p) }));
});

/** Los mentores, para elegir el principal al preseleccionar (REVISION, 23 nov) */
export const leerMentores = cache(async () => {
  const supabase = await clienteServidor();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, last_name, email")
    .eq("role", "mentor")
    .is("archived_at", null)
    .order("full_name");
  return (data ?? []).map((p) => ({ id: p.id, nombre: nombrePersona(p) }));
});

export const leerComiteDefecto = cache(async (): Promise<string[]> => {
  const supabase = await clienteServidor();
  const { data } = await supabase
    .from("platform_settings")
    .select("value")
    .eq("key", "comite_miembros")
    .maybeSingle();
  return Array.isArray(data?.value) ? (data.value as string[]) : [];
});

export async function leerActas(candidaturaId: string) {
  const supabase = await clienteServidor();
  const { data } = await supabase
    .from("comite_actas")
    .select(
      "id, tipo, faltaban, advertencia_motivo, fecha, resumen, decision, estadio, estadio_propuesto, estadio_motivo, motivo, revision_on, puede_volver, mensaje, cerrada_at, documento_id, mentor:profiles!comite_actas_mentor_principal_id_fkey(full_name, last_name, email), candidatura_documentos(id, nombre, storage_path, bytes, created_at), comite_firmas(profile_id, firmado_at, profiles(full_name, last_name, email))",
    )
    .eq("candidatura_id", candidaturaId)
    .order("created_at", { ascending: false });

  return (data ?? []).map((a) => ({
    id: a.id,
    tipo: (a.tipo ?? "preseleccion") as TipoActa,
    faltaban: a.faltaban,
    advertencia: a.advertencia_motivo,
    fecha: a.fecha,
    resumen: a.resumen,
    decision: a.decision as Decision,
    estadio: a.estadio as Estadio | null,
    estadioPropuesto: a.estadio_propuesto as Estadio | null,
    estadioMotivo: a.estadio_motivo,
    motivo: a.motivo,
    revisionOn: a.revision_on,
    puedeVolver: a.puede_volver,
    mensaje: a.mensaje,
    cerradaAt: a.cerrada_at,
    mentor: a.mentor ? nombrePersona(a.mentor as { full_name: string | null; last_name: string | null; email: string | null }) : null,
    documento: a.candidatura_documentos as unknown as {
      id: string;
      nombre: string;
      storage_path: string;
      bytes: number | null;
      created_at: string;
    } | null,
    firmas: (a.comite_firmas as unknown as {
      profile_id: string;
      firmado_at: string | null;
      profiles: { full_name: string | null; last_name: string | null; email: string | null } | null;
    }[]).map((f) => ({
      profileId: f.profile_id,
      nombre: f.profiles ? nombrePersona(f.profiles) : "—",
      firmadoAt: f.firmado_at,
    })),
  }));
}

export type Acta = Awaited<ReturnType<typeof leerActas>>[number];

/**
 * Las candidaturas aplazadas cuya fecha de revisión ha llegado, y que no
 * tienen un acta después. Es un aviso que se calcula: se va solo cuando el
 * comité vuelve a reunirse.
 */
export const leerRevisionesComite = cache(async () => {
  const supabase = await clienteServidor();
  const hoy = new Date().toISOString().slice(0, 10);
  const { data } = await supabase
    .from("comite_actas")
    .select("id, candidatura_id, revision_on, created_at, cerrada_at, candidaturas(nombre)")
    .order("created_at", { ascending: false });

  const ultima = new Map<string, NonNullable<typeof data>[number]>();
  for (const a of data ?? []) if (!ultima.has(a.candidatura_id)) ultima.set(a.candidatura_id, a);

  return [...ultima.values()]
    .filter((a) => a.cerrada_at && a.revision_on && a.revision_on <= hoy)
    .map((a) => ({
      candidaturaId: a.candidatura_id,
      nombre: (a.candidaturas as unknown as { nombre: string } | null)?.nombre ?? "",
      revisionOn: a.revision_on!,
    }));
});

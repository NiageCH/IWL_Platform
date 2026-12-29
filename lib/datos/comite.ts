import { cache } from "react";
import { clienteServidor } from "@/lib/supabase/servidor";
import type { Decision, TipoActa } from "@/lib/comite";
import type { Estadio } from "@/lib/estadios";
import { nombrePersona } from "@/lib/etiquetas";
import { diasEntre } from "@/lib/onboarding";
import { estadoSinActa, plazosSinActa } from "@/lib/embudo";
import { hoyMadrid } from "@/lib/utils";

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
  // Sin su Acuerdo firmado por las dos partes, la base no deja asignarlos
  const { data: con } = await supabase.rpc("mentores_con_acuerdo");
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, last_name, email")
    .eq("role", "mentor")
    .in("id", con ?? [])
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

export interface SinActa {
  candidaturaId: string;
  nombre: string;
  celebradaOn: string;
  dias: number;
  estado: "atencion" | "vencido";
}

/**
 * «¿La llevamos a comité o la descartamos?» (REVISION, 25 dic): ya se habló
 * con ella, está anotado, no hay otra reunión en marcha y lleva sin acta los
 * días que fija Administración → Programa. Se calcula: se va al guardar el acta, al descartarla o al
 * proponerle otra reunión.
 */
export async function leerSinActaCon(supabase: Pick<Awaited<ReturnType<typeof clienteServidor>>, "from">): Promise<SinActa[]> {
  const [{ data }, { data: ajuste }] = await Promise.all([
    supabase
      .from("candidaturas")
      .select("id, nombre, candidatura_reuniones(estado, celebrada_on, notas), comite_actas(id)")
      .eq("estado", "reunion")
      .eq("is_demo", false),
    supabase.from("platform_settings").select("value").eq("key", "reunion_sin_acta_dias").maybeSingle(),
  ]);
  const plazos = plazosSinActa(ajuste?.value);
  const hoy = hoyMadrid();
  return (data ?? [])
    .flatMap((c): SinActa[] => {
      const reuniones = c.candidatura_reuniones as unknown as { estado: string; celebrada_on: string | null; notas: string | null }[];
      if ((c.comite_actas as unknown[]).length) return [];
      if (reuniones.some((r) => ["propuesta", "contrapropuesta", "confirmada"].includes(r.estado))) return [];
      const ultima = reuniones
        .filter((r) => r.celebrada_on && r.notas?.trim())
        .map((r) => r.celebrada_on!)
        .sort()
        .at(-1);
      if (!ultima) return [];
      const dias = diasEntre(ultima, hoy);
      const estado = estadoSinActa(dias, plazos);
      return estado ? [{ candidaturaId: c.id, nombre: c.nombre, celebradaOn: ultima, dias, estado }] : [];
    })
    .sort((a, b) => b.dias - a.dias);
}

export const leerSinActa = cache(async () => leerSinActaCon(await clienteServidor()));

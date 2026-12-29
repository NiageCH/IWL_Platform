import { cache } from "react";
import type { CuentaAcceso } from "@/lib/acceso";
import type { AccesoLeido } from "@/lib/datos/acceso-candidata";
import { leerCorreos } from "@/lib/datos/correos";
import { situacionMentor, tieneAcceso, type DocumentoMentor, type SituacionMentor } from "@/lib/mentor";
import { clienteServidor, personaActual } from "@/lib/supabase/servidor";
import type { clienteServicio } from "@/lib/supabase/servicio";

export interface PlantillaMentor {
  id: string;
  version: number;
  texto: string;
  hash: string;
  created_at: string;
}

const COLUMNAS_PLANTILLA = "id, version, texto, hash, created_at";
/** Sin el texto ni el rastro: para listas y estados no hacen falta */
const COLUMNAS_DOCUMENTO =
  "id, profile_id, tipo, numero, plantilla_id, plantilla_version, datos, firmado_at, firmante_nombre, contrafirmado_at, contrafirmante_nombre, retirado_at";

/** La que se firma hoy, o una versión concreta: la del Acuerdo de un mentor */
export async function leerPlantillaMentor(id?: string): Promise<PlantillaMentor | null> {
  const supabase = await clienteServidor();
  let q = supabase.from("mentor_plantillas").select(COLUMNAS_PLANTILLA);
  if (id) q = q.eq("id", id);
  const { data } = await q.order("version", { ascending: false }).limit(1).maybeSingle();
  return data;
}

/** La situación de varios mentores, o de todos. Con la sesión: dirección, o el propio */
export async function leerSituacionesMentor(profileId?: string): Promise<Map<string, SituacionMentor>> {
  const supabase = await clienteServidor();
  let docs = supabase.from("mentor_documentos").select(COLUMNAS_DOCUMENTO);
  let margenes = supabase.from("mentor_margenes").select("profile_id, hasta");
  if (profileId) {
    docs = docs.eq("profile_id", profileId);
    margenes = margenes.eq("profile_id", profileId);
  }
  const [{ data: d }, { data: m }] = await Promise.all([docs, margenes]);
  const ids = new Set([...(d ?? []).map((x) => x.profile_id), ...(m ?? []).map((x) => x.profile_id)]);
  if (profileId) ids.add(profileId);
  return new Map(
    [...ids].map((id) => [
      id,
      situacionMentor(
        (d ?? []).filter((x) => x.profile_id === id) as unknown as DocumentoMentor[],
        (m ?? []).find((x) => x.profile_id === id) ?? null,
      ),
    ]),
  );
}

export async function leerSituacionMentor(profileId: string): Promise<SituacionMentor> {
  return (await leerSituacionesMentor(profileId)).get(profileId)!;
}

/** La de quien mira, si es mentor. Nulo para los demás */
export const leerMiSituacionMentor = cache(async (): Promise<(SituacionMentor & { acceso: boolean }) | null> => {
  const persona = await personaActual();
  if (persona?.role !== "mentor") return null;
  const s = await leerSituacionMentor(persona.id);
  return { ...s, acceso: tieneAcceso(s) };
});

export interface Contrafirmante {
  profile_id: string;
  nombre: string;
  cargo: string;
}

/** Quién contrafirma por IWL, o nulo si no se ha elegido en Programa */
export function comoContrafirmante(valor: unknown): Contrafirmante | null {
  const v = (valor ?? {}) as Partial<Contrafirmante>;
  return v.profile_id && v.nombre ? { profile_id: v.profile_id, nombre: v.nombre, cargo: v.cargo ?? "" } : null;
}

export async function leerContrafirmante(): Promise<Contrafirmante | null> {
  const supabase = await clienteServidor();
  const { data } = await supabase.from("platform_settings").select("value").eq("key", "mentor_contrafirmante").maybeSingle();
  return comoContrafirmante(data?.value);
}

/** Su cuenta y el último correo con su acceso, como el de una candidata */
export async function leerAccesoMentor(profileId: string): Promise<AccesoLeido> {
  const supabase = await clienteServidor();
  const [{ data: p }, [correo]] = await Promise.all([
    supabase.from("profiles").select("created_at, primer_acceso_at, contrasena_cambiada_at").eq("id", profileId).maybeSingle(),
    leerCorreos({ profileId, evento: "acceso_mentor" }),
  ]);
  const cuenta: CuentaAcceso | null = p
    ? { creada: p.created_at, primerAcceso: p.primer_acceso_at, contrasenaCambiada: p.contrasena_cambiada_at }
    : null;
  return { candidaturaId: null, cuenta, correo: correo ?? null };
}

export interface MentorSinAcuerdo {
  id: string;
  nombre: string;
  hasta: string | null;
  firmado: boolean;
  companias: string[];
}

/**
 * Los mentores sin puerta abierta, para lo que se manda con la clave de
 * servicio: el resumen diario no puede contarles por correo lo que la base
 * ya no les deja ver.
 */
export async function mentoresSinAcceso(servicio: ReturnType<typeof clienteServicio>): Promise<Set<string>> {
  const [{ data: mentores }, { data: firmados }, { data: margenes }] = await Promise.all([
    servicio.from("profiles").select("id").eq("role", "mentor"),
    servicio.from("mentor_documentos").select("profile_id").eq("tipo", "acuerdo").not("contrafirmado_at", "is", null),
    servicio.from("mentor_margenes").select("profile_id, hasta"),
  ]);
  const abiertos = new Set([
    ...(firmados ?? []).map((f) => f.profile_id),
    ...(margenes ?? []).filter((m) => !m.hasta || new Date(m.hasta) > new Date()).map((m) => m.profile_id),
  ]);
  return new Set((mentores ?? []).map((m) => m.id).filter((id) => !abiertos.has(id)));
}

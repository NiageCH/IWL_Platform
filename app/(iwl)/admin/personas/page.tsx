import { PersonasYAccesos } from "@/components/personas-accesos";
import { firmarFotos } from "@/lib/datos/logos";
import { nombrePersona } from "@/lib/etiquetas";
import type { AsignacionPersona, PersonaLista } from "@/lib/personas";
import { clienteServidor, personaActual } from "@/lib/supabase/servidor";

export const metadata = { title: "Personas · Administración" };

/**
 * Personas y accesos. Aquí se lee; las pestañas, los filtros y el buscador
 * van en `PersonasYAccesos`, y quién cae en cada grupo, en `lib/personas.ts`.
 */
export default async function AdminPersonas() {
  const supabase = await clienteServidor();
  const [yo, personas, companias] = await Promise.all([
    personaActual(),
    supabase.from("admin_personas").select("*").order("is_active", { ascending: false }).order("full_name").order("email"),
    supabase.from("companies").select("id, name, slug, tramo, cierre, archived_at").order("name"),
  ]);

  const fotos = await firmarFotos((personas.data ?? []).map((p) => p.photo_path));

  const lista: PersonaLista[] = (personas.data ?? []).map((p) => ({
    id: p.id!,
    email: p.email ?? "",
    full_name: p.full_name,
    last_name: p.last_name,
    nombre: nombrePersona(p),
    role: p.role!,
    job_title: p.job_title,
    expertise: p.expertise,
    bio: p.bio,
    linkedin_url: p.linkedin_url,
    foto: fotos.get(p.photo_path ?? "") ?? null,
    activa: p.is_active ?? false,
    haEntrado: !(p.correo_editable ?? false),
    ultimoAcceso: p.ultimo_acceso,
    tieneActividad: p.tiene_actividad ?? true,
    esMia: p.id === yo?.id,
    asignaciones: (p.asignaciones ?? []) as unknown as AsignacionPersona[],
  }));

  const proyectos = (companias.data ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    tramo: c.tramo,
    cierre: c.cierre,
    archivada: c.archived_at !== null,
  }));

  return (
    <PersonasYAccesos
      personas={lista}
      proyectos={proyectos}
      asignables={proyectos.filter((p) => !p.archivada).map(({ id, name }) => ({ id, name }))}
    />
  );
}

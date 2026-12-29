import { PersonasYAccesos } from "@/components/personas-accesos";
import { FranjaAviso } from "@/components/vistas/franja-aviso";
import { MentoresSinAcuerdo } from "@/components/vistas/mentor";
import { leerSituacionesMentor } from "@/lib/datos/mentor";
import { situacionMentor } from "@/lib/mentor";
import { firmarFotos } from "@/lib/datos/logos";
import { nombrePersona } from "@/lib/etiquetas";
import type { AsignacionPersona, PersonaLista } from "@/lib/personas";
import { clienteServidor, personaActual } from "@/lib/supabase/servidor";

export const metadata = { title: "Personas · Administración" };

/**
 * Personas y accesos. Aquí se lee; las pestañas, los filtros y el buscador
 * van en `PersonasYAccesos`, y quién cae en cada grupo, en `lib/personas.ts`.
 */
export default async function AdminPersonas({ searchParams }: PageProps<"/admin/personas">) {
  const { aviso } = await searchParams;
  const supabase = await clienteServidor();
  const [yo, personas, companias, mentores] = await Promise.all([
    personaActual(),
    supabase.from("admin_personas").select("*").order("is_active", { ascending: false }).order("full_name").order("email"),
    supabase.from("companies").select("id, name, slug, tramo, cierre, archived_at").order("name"),
    leerSituacionesMentor(),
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
    mentor: p.role === "mentor" ? (mentores.get(p.id!) ?? situacionMentor([], null)) : null,
  }));

  const proyectos = (companias.data ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    tramo: c.tramo,
    cierre: c.cierre,
    archivada: c.archived_at !== null,
  }));

  const sinAcuerdo = lista.flatMap((p) =>
    p.activa && p.mentor?.margen && !p.mentor.acuerdo
      ? [{ id: p.id, nombre: p.nombre, companias: p.asignaciones.map((a) => a.company_name), situacion: p.mentor }]
      : [],
  );

  return (
    <>
      <FranjaAviso aviso={aviso} />
      <MentoresSinAcuerdo mentores={sinAcuerdo} />
      <PersonasYAccesos
        personas={lista}
        proyectos={proyectos}
        asignables={proyectos.filter((p) => !p.archivada).map(({ id, name }) => ({ id, name }))}
      />
    </>
  );
}

import { nombreCierre } from "@/lib/cierre";
import type { EstadoVisual } from "@/lib/estados";
import { estadoAcuerdo, type SituacionMentor } from "@/lib/mentor";

/**
 * Personas y accesos: quién va en cada pestaña y en qué grupo (REVISION,
 * 25 dic). Compartido entre la página, que lee, y la lista, que filtra.
 */

export interface AsignacionPersona {
  company_id: string;
  company_name: string;
  company_slug: string;
  member_role: string;
}

export interface PersonaLista {
  id: string;
  email: string;
  full_name: string | null;
  last_name: string | null;
  nombre: string;
  role: string;
  job_title: string | null;
  expertise: string[] | null;
  bio: string | null;
  linkedin_url: string | null;
  foto: string | null;
  activa: boolean;
  /** Ha entrado alguna vez: desde entonces su correo ya no se cambia */
  haEntrado: boolean;
  ultimoAcceso: string | null;
  tieneActividad: boolean;
  esMia: boolean;
  asignaciones: AsignacionPersona[];
  /** En qué está su Acuerdo. Solo en los mentores */
  mentor?: SituacionMentor | null;
}

export interface ProyectoLista {
  id: string;
  name: string;
  slug: string;
  tramo: string;
  cierre: string | null;
  archivada: boolean;
}

/** Los papeles de casa, en el orden en que se leen. Lo demás es Fundadoras */
export const GRUPOS_INTERNOS = [
  { rol: "admin_iwl", nombre: "Dirección" },
  { rol: "equipo_iwl", nombre: "Equipo" },
  { rol: "revisor_niage", nombre: "Niage" },
  { rol: "mentor", nombre: "Mentores" },
] as const;

const ROLES: Record<string, string> = {
  admin_iwl: "Dirección",
  equipo_iwl: "Equipo",
  revisor_niage: "Niage",
  mentor: "Mentoría",
  fundadora: "Fundadora",
  lector_externo: "Lectura externa",
  candidata: "Candidata",
};

export const nombreRol = (rol: string): string => ROLES[rol] ?? rol;

export const esInterna = (rol: string): boolean => GRUPOS_INTERNOS.some((g) => g.rol === rol);

export type SituacionProyecto = "preseleccionada" | "programa" | "descartada" | "cerrada";

/**
 * En qué está un proyecto. El descarte de una preseleccionada archiva su
 * compañía sin sacarla de la entrada; archivar una del programa es
 * terminarla, aunque no lleve cierre.
 */
export function situacionProyecto(p: Pick<ProyectoLista, "tramo" | "cierre" | "archivada">): SituacionProyecto {
  if (p.cierre) return "cerrada";
  if (p.archivada) return p.tramo === "entrada" ? "descartada" : "cerrada";
  return p.tramo === "entrada" ? "preseleccionada" : "programa";
}

export function estadoProyecto(p: ProyectoLista): { valor: EstadoVisual; rotulo: string } {
  switch (situacionProyecto(p)) {
    case "preseleccionada":
      return { valor: "curso", rotulo: "Preseleccionada" };
    case "programa":
      return { valor: "hecho", rotulo: "En el programa" };
    case "descartada":
      return { valor: "no_aplica", rotulo: "Descartada" };
    case "cerrada":
      return { valor: "no_aplica", rotulo: p.cierre ? nombreCierre(p.cierre) : "Archivada" };
  }
}

export function estadoPersona(p: Pick<PersonaLista, "activa" | "haEntrado" | "mentor">): { valor: EstadoVisual; rotulo: string } {
  if (!p.activa) return { valor: "no_aplica", rotulo: "Sin acceso" };
  // De un mentor, lo que importa es si ha firmado: hasta entonces no ve nada
  const acuerdo = p.mentor ? estadoAcuerdo(p.mentor) : null;
  if (acuerdo) return acuerdo;
  return p.haEntrado ? { valor: "hecho", rotulo: "Activa" } : { valor: "pendiente", rotulo: "Sin entrar todavía" };
}

export type FiltroProyecto = "en_curso" | SituacionProyecto;

export const FILTROS_PROYECTO: Array<{ valor: FiltroProyecto; nombre: string }> = [
  { valor: "en_curso", nombre: "En curso" },
  { valor: "preseleccionada", nombre: "Preseleccionadas" },
  { valor: "programa", nombre: "En el programa" },
  { valor: "descartada", nombre: "Descartadas" },
  { valor: "cerrada", nombre: "Cerradas" },
];

export function pasaFiltro(situacion: SituacionProyecto, filtro: FiltroProyecto): boolean {
  if (filtro === "en_curso") return situacion === "preseleccionada" || situacion === "programa";
  return situacion === filtro;
}

export interface GrupoProyecto {
  proyecto: ProyectoLista;
  situacion: SituacionProyecto;
  personas: PersonaLista[];
}

/** Las cuentas por proyecto. Un proyecto sin ninguna cuenta no sale */
export function agruparPorProyecto(personas: PersonaLista[], proyectos: ProyectoLista[]): GrupoProyecto[] {
  return proyectos
    .map((proyecto) => ({
      proyecto,
      situacion: situacionProyecto(proyecto),
      personas: personas.filter((p) => p.asignaciones.some((a) => a.company_id === proyecto.id)),
    }))
    .filter((g) => g.personas.length > 0);
}

/**
 * Las que no tienen proyecto con el que seguir: ninguno, o solo descartados.
 * Una descartada conserva a su equipo —si se reabre, vuelve con él—, así que
 * sin mirar esto su fundadora no saldría en ningún sitio a primera vista.
 */
export function sinProyecto(
  personas: PersonaLista[],
  proyectos: ProyectoLista[],
): Array<{ persona: PersonaLista; descartado: string | null }> {
  const porId = new Map(proyectos.map((p) => [p.id, p]));
  return personas.flatMap((persona) => {
    const suyos = persona.asignaciones.flatMap((a) => porId.get(a.company_id) ?? []);
    if (suyos.some((p) => situacionProyecto(p) !== "descartada")) return [];
    return [{ persona, descartado: suyos[0]?.name ?? null }];
  });
}

const llano = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Por nombre o correo, sin que cuenten las tildes ni las mayúsculas */
export function coincide(p: Pick<PersonaLista, "nombre" | "email">, busqueda: string): boolean {
  const b = llano(busqueda.trim());
  return b === "" || llano(p.nombre).includes(b) || llano(p.email).includes(b);
}

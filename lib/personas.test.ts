import { describe, expect, it } from "vitest";
import {
  agruparPorProyecto,
  coincide,
  esInterna,
  estadoPersona,
  estadoProyecto,
  pasaFiltro,
  sinProyecto,
  situacionProyecto,
  type PersonaLista,
  type ProyectoLista,
} from "@/lib/personas";

const proyecto = (id: string, mas: Partial<ProyectoLista> = {}): ProyectoLista => ({
  id,
  name: `Proyecto ${id}`,
  slug: id,
  tramo: "incubacion",
  cierre: null,
  archivada: false,
  ...mas,
});

const persona = (id: string, proyectos: string[]): PersonaLista => ({
  id,
  email: `${id}@prueba.test`,
  full_name: id,
  last_name: null,
  nombre: id,
  role: "fundadora",
  job_title: null,
  expertise: null,
  bio: null,
  linkedin_url: null,
  foto: null,
  activa: true,
  haEntrado: true,
  ultimoAcceso: null,
  tieneActividad: false,
  esMia: false,
  asignaciones: proyectos.map((p) => ({
    company_id: p,
    company_name: p,
    company_slug: p,
    member_role: "fundadora",
  })),
});

describe("en qué está un proyecto", () => {
  it("distingue la descartada en la entrada de la que terminó el programa", () => {
    expect(situacionProyecto(proyecto("a", { tramo: "entrada" }))).toBe("preseleccionada");
    expect(situacionProyecto(proyecto("a"))).toBe("programa");
    expect(situacionProyecto(proyecto("a", { tramo: "entrada", archivada: true }))).toBe("descartada");
    expect(situacionProyecto(proyecto("a", { archivada: true }))).toBe("cerrada");
    expect(situacionProyecto(proyecto("a", { cierre: "graduada" }))).toBe("cerrada");
  });

  it("una cerrada dice cómo terminó", () => {
    expect(estadoProyecto(proyecto("a", { cierre: "graduada" })).rotulo).toBe("Graduada");
    expect(estadoProyecto(proyecto("a", { archivada: true })).rotulo).toBe("Archivada");
  });

  it("«En curso» son las preseleccionadas y las del programa", () => {
    expect((["preseleccionada", "programa", "descartada", "cerrada"] as const).map((s) => pasaFiltro(s, "en_curso"))).toEqual([
      true,
      true,
      false,
      false,
    ]);
  });
});

describe("los grupos de Fundadoras", () => {
  const proyectos = [
    proyecto("viva"),
    proyecto("descartada", { tramo: "entrada", archivada: true }),
    proyecto("graduada", { cierre: "graduada" }),
    proyecto("vacia"),
  ];

  it("un proyecto sin cuentas no sale, y quien está en dos sale en los dos", () => {
    const grupos = agruparPorProyecto([persona("ana", ["viva", "graduada"])], proyectos);
    expect(grupos.map((g) => g.proyecto.id)).toEqual(["viva", "graduada"]);
  });

  it("sin proyecto van quien no tiene ninguno y quien solo tiene uno descartado", () => {
    const resultado = sinProyecto(
      [
        persona("suelta", []),
        persona("descartada", ["descartada"]),
        persona("repite", ["descartada", "viva"]),
        persona("graduada", ["graduada"]),
      ],
      proyectos,
    );
    expect(resultado.map((r) => [r.persona.id, r.descartado])).toEqual([
      ["suelta", null],
      ["descartada", "Proyecto descartada"],
    ]);
  });
});

describe("cada persona", () => {
  it("la de casa va en Internos; fundadoras, lectura externa y candidatas, no", () => {
    expect(["admin_iwl", "equipo_iwl", "revisor_niage", "mentor"].every(esInterna)).toBe(true);
    expect(["fundadora", "lector_externo", "candidata"].some(esInterna)).toBe(false);
  });

  it("sin acceso manda sobre si ha entrado o no", () => {
    expect(estadoPersona({ activa: false, haEntrado: true }).rotulo).toBe("Sin acceso");
    expect(estadoPersona({ activa: true, haEntrado: false }).rotulo).toBe("Sin entrar todavía");
    expect(estadoPersona({ activa: true, haEntrado: true }).rotulo).toBe("Activa");
  });

  it("se encuentra por nombre o correo, sin tildes ni mayúsculas", () => {
    const p = { nombre: "Inés Peña", email: "ines@prueba.test" };
    expect(coincide(p, "INES pena")).toBe(true);
    expect(coincide(p, "@prueba")).toBe(true);
    expect(coincide(p, "marta")).toBe(false);
  });
});

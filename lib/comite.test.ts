import { describe, expect, it } from "vitest";
import { contenidoActa, mensajeDescarte, textoFaltan } from "./comite";

describe("lo firmado de un acta", () => {
  const BASE = {
    actaId: "a",
    candidaturaId: "c",
    fecha: "2026-11-20",
    resumen: "Equipo sólido.",
    decision: "descartada" as const,
    estadio: null,
    estadioPropuesto: null,
    estadioMotivo: null,
    motivo: "Fuera del foco.",
    revisionOn: null,
    puedeVolver: true,
    miembros: ["p2", "p1"],
  };

  it("no depende del orden de los miembros: son personas, no una lista", () => {
    expect(contenidoActa(BASE)).toBe(contenidoActa({ ...BASE, miembros: ["p1", "p2"] }));
  });

  it("cambia si cambia algo de lo que se congela al firmar", () => {
    expect(contenidoActa(BASE)).not.toBe(contenidoActa({ ...BASE, motivo: "Otro." }));
    expect(contenidoActa(BASE)).not.toBe(contenidoActa({ ...BASE, puedeVolver: false }));
  });

  /*
   * El de preselección, letra a letra: es el de las actas firmadas antes
   * de los dos comités, y su hash se vuelve a calcular al regenerar el PDF.
   * Si esto cambia, esas actas dejan de poder comprobarse.
   */
  it("el de preselección es el de siempre, con tipo o sin él", () => {
    const deSiempre = [
      "Acta del comité de selección",
      "Acta: a",
      "Candidatura: c",
      "Fecha: 2026-11-20",
      "Decisión: descartada",
      "Estadio: ",
      "Estadio declarado: ",
      "Motivo del cambio de estadio: ",
      "Motivo: Fuera del foco.",
      "Revisión: ",
      "Puede volver a presentarse: sí",
      "Miembros: p1, p2",
      "Resumen:",
      "Equipo sólido.",
    ].join("\n");
    expect(contenidoActa(BASE)).toBe(deSiempre);
    expect(contenidoActa({ ...BASE, tipo: "preseleccion" })).toBe(deSiempre);
  });

  it("el de selección lleva su cabecera, y lo que faltaba y por qué", () => {
    const sel = { ...BASE, tipo: "seleccion" as const, decision: "entra" as const, motivo: null, puedeVolver: null, faltaban: 2, advertenciaMotivo: "Antes de vacaciones." };
    const texto = contenidoActa(sel);
    expect(texto.split("\n")[0]).toBe("Acta del comité de selección · due diligence");
    expect(texto).toMatch(/Faltaban sin validar al convocarlo: 2/);
    expect(texto).toMatch(/Por qué se celebró igual: Antes de vacaciones\./);
    expect(texto).not.toBe(contenidoActa({ ...sel, faltaban: 0, advertenciaMotivo: null }));
    expect(texto).not.toBe(contenidoActa({ ...BASE, decision: "entra" as const }));
  });

  it("la advertencia dice documentos, o puntos del diagnóstico en idea", () => {
    expect(textoFaltan(3, false)).toBe("Faltan 3 documentos sin validar");
    expect(textoFaltan(1, false)).toBe("Falta 1 documento sin validar");
    expect(textoFaltan(2, true)).toBe("Faltan 2 puntos del diagnóstico sin revisar");
  });
});

describe("el mensaje de un descarte", () => {
  it("dice si puede volver, solo si puede", () => {
    expect(mensajeDescarte("Agustina Gómez", "Siren", true)).toContain("Podéis volver a presentaros");
    expect(mensajeDescarte("Agustina Gómez", "Siren", false)).not.toContain("volver a presentaros");
    expect(mensajeDescarte("Agustina Gómez", "Siren", false)).toMatch(/^Hola, Agustina:/);
  });
});

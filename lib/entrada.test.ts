import { describe, expect, it } from "vitest";
import {
  estadoEquity,
  estadoTope,
  fueraDeHorquilla,
  horquillaDe,
  mensajeDescartePreseleccionada,
  pasoEntrada,
  siguientePasoEntrada,
  textoHorquilla,
} from "./entrada";

describe("la preseleccionada", () => {
  it("el siguiente paso dice qué hacer en cada revisión, y que decide el comité de selección", () => {
    expect(siguientePasoEntrada("facturando")).toMatch(/due diligence/);
    expect(siguientePasoEntrada("facturando")).toMatch(/comité de selección/);
    expect(siguientePasoEntrada("idea")).toMatch(/diagnóstico/);
    expect(siguientePasoEntrada("idea")).toMatch(/comité de selección/);
  });

  it("el mensaje de descartarla le habla por su nombre y deja hueco para el motivo", () => {
    const m = mensajeDescartePreseleccionada("Lucía Pérez", "Siren");
    expect(m).toMatch(/^Hola, Lucía:/);
    expect(m).toMatch(/con Siren/);
    expect(m).toMatch(/\[El motivo/);
    expect(m).toMatch(/NDA/);
    expect(m).not.toMatch(/!/);
  });
});

describe("el paso de una preseleccionada", () => {
  const base = {
    estadio: "facturando" as const,
    situacionDicha: true,
    situacionConfirmada: true,
    hechos: 3,
    total: 10,
    seleccion: "sin_convocar" as const,
    anexo: null,
  };

  it("va por orden: situación, confirmación, due diligence, comité de selección", () => {
    expect(pasoEntrada({ ...base, situacionDicha: false })).toEqual({ texto: "Falta que diga su situación societaria", quien: "ella" });
    expect(pasoEntrada({ ...base, situacionConfirmada: false }).quien).toBe("iwl");
    expect(pasoEntrada(base)).toEqual({ texto: "Due diligence: 3 de 10 obligatorios", quien: "ella" });
    expect(pasoEntrada({ ...base, hechos: 10 })).toEqual({ texto: "Convocar el comité de selección", quien: "iwl" });
    expect(pasoEntrada({ ...base, seleccion: "convocado" })).toEqual({ texto: "Firmar el acta del comité de selección", quien: "iwl" });
  });

  it("en idea cuenta el diagnóstico, no el due diligence", () => {
    const idea = { ...base, estadio: "idea" as const, hechos: 2, total: 5 };
    expect(pasoEntrada(idea)).toEqual({ texto: "Diagnóstico: 2 de 5 revisados", quien: "ella" });
    expect(pasoEntrada({ ...idea, hechos: 5 }).texto).toBe("Convocar el comité de selección");
  });

  it("convocado sin completar —excepción de dirección— espera al acta, no a ella", () => {
    expect(pasoEntrada({ ...base, seleccion: "convocado" }).texto).toBe("Firmar el acta del comité de selección");
  });

  it("con «entra», el Acuerdo: proponerlo es de dirección, después esperar su aceptación y firmar", () => {
    const entra = { ...base, seleccion: "entra" as const };
    expect(pasoEntrada(entra)).toEqual({ texto: "Proponerle el Acuerdo", quien: "direccion" });
    expect(pasoEntrada({ ...entra, anexo: "borrador" }).quien).toBe("direccion");
    expect(pasoEntrada({ ...entra, anexo: "comentado" }).quien).toBe("ella");
    expect(pasoEntrada({ ...entra, anexo: "aceptado" }).texto).toBe("Firmar el Acuerdo");
  });
});

describe("Sin Acuerdo no se trabaja", () => {
  it("la horquilla vacía no se comprueba; fuera de ella, sí", () => {
    expect(horquillaDe({}, "idea")).toBeNull();
    const h = horquillaDe({ idea: { min: 8, max: 12 } }, "idea");
    expect(h).toEqual({ min: 8, max: 12 });
    expect(fueraDeHorquilla(10, h)).toBe(false);
    expect(fueraDeHorquilla(5, h)).toBe(true);
    expect(fueraDeHorquilla(5, null)).toBe(false);
    expect(textoHorquilla(h!)).toBe("entre el 8\u00a0% y el 12\u00a0%");
    // Con decimales, tal cual y con coma
    expect(textoHorquilla({ min: 7.5, max: null })).toBe("desde el 7,5\u00a0%");
  });

  it("sin sociedad el equity está comprometido; constituida, materializado", () => {
    expect(estadoEquity("sin_constituir", null)).toBe("comprometido");
    expect(estadoEquity("en_constitucion", null)).toBe("comprometido");
    expect(estadoEquity("constituida", "2027-01-15")).toBe("materializado");
    expect(estadoEquity("constituida", null)).toBeNull();
  });

  it("el tope: atención al llegar, vencido a la semana, y solo con diagnóstico (idea)", () => {
    expect(estadoTope("idea", 13, 14)).toBeNull();
    expect(estadoTope("idea", 14, 14)).toBe("atencion");
    expect(estadoTope("idea", 21, 14)).toBe("vencido");
    expect(estadoTope("facturando", 40, 14)).toBeNull();
  });
});

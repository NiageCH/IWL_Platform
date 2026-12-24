import { describe, expect, it } from "vitest";
import { cambiosAnexo } from "./anexo-cambios";

describe("qué cambió entre dos propuestas de Acuerdo", () => {
  const PRIMERA = {
    duration_months: 12,
    committed_hours: "120",
    committed_cash: null,
    equity_pct: "3",
    starts_on: "2027-01-15",
    ends_on: "2028-01-14",
    other_commitments: "",
    firmantes: [{ nombre: "Lucía", apellidos: "Pérez", calidad: "personal" }],
    hitos_economicos: [{ titulo: "Primer piloto", fecha: "2027-06-01", equity_pct: 1, financiacion: null }],
    hoja_de_ruta: [{ tramo: 1, hitos: [{ titulo: "20 entrevistas", fecha: "2027-03-01" }] }],
  };

  it("lo mismo no tiene cambios", () => {
    expect(cambiosAnexo(PRIMERA, structuredClone(PRIMERA))).toEqual([]);
  });

  it("las cifras, en palabras y en el orden del Acuerdo", () => {
    const cambios = cambiosAnexo(PRIMERA, { ...PRIMERA, committed_hours: "140", equity_pct: "2.5", committed_cash: 5000 });
    expect(cambios.map((c) => c.campo)).toEqual(["Horas comprometidas", "Aportación en dinero", "Equity"]);
    expect(cambios[0]).toEqual({ campo: "Horas comprometidas", antes: "120 h", despues: "140 h" });
    expect(cambios[1].antes).toBe("—");
  });

  it("un número que llega como texto o como número es el mismo", () => {
    expect(cambiosAnexo(PRIMERA, { ...PRIMERA, committed_hours: 120, equity_pct: 3 })).toEqual([]);
  });

  it("los hitos, por título: el que entra, el que sale y el que se mueve", () => {
    const cambios = cambiosAnexo(PRIMERA, {
      ...PRIMERA,
      hitos_economicos: [{ titulo: "Primer cliente", fecha: "2027-09-01", equity_pct: 1, financiacion: null }],
      hoja_de_ruta: [{ tramo: 1, hitos: [{ titulo: "20 entrevistas", fecha: "2027-04-01" }] }],
    });
    const campos = cambios.map((c) => c.campo);
    expect(campos).toContain("Hito económico «Primer cliente»");
    expect(cambios.find((c) => c.campo === "Hito económico «Primer piloto»")!.despues).toBe("Ya no está");
    expect(cambios.find((c) => c.campo === "Hito «20 entrevistas»")).toMatchObject({ antes: expect.stringMatching(/mar/), despues: expect.stringMatching(/abr/) });
  });

  it("quién firma", () => {
    const cambios = cambiosAnexo(PRIMERA, { ...PRIMERA, firmantes: [...PRIMERA.firmantes, { nombre: "Ana", apellidos: "Ruiz", calidad: "personal" }] });
    expect(cambios).toEqual([{ campo: "Firman", antes: "Lucía Pérez", despues: "Lucía Pérez, Ana Ruiz" }]);
  });
});

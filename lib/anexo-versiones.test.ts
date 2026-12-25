import { describe, expect, it } from "vitest";
import { leerVersiones, propuestaComentada, propuestaEnRevision, propuestaVigente, type VersionAnexo } from "@/lib/anexo-versiones";

const v = (id: string, annex_id: string, momento: string, dia: number, horas: number): VersionAnexo => ({
  id,
  annex_id,
  momento,
  contenido: { committed_hours: horas },
  autor_nombre: null,
  created_at: `2027-01-${String(dia).padStart(2, "0")}T10:00:00+00:00`,
});

// Llegan como las da la base: de la más reciente a la más antigua
const LEIDAS = leerVersiones([
  v("d", "renovado", "propuesto", 9, 200),
  v("c", "primero", "firmado", 6, 140),
  v("b", "primero", "propuesto", 4, 140),
  v("a", "primero", "propuesto", 1, 120),
]);

describe("las propuestas de un Acuerdo", () => {
  it("se numeran dentro de su Anexo, y la firma no es una propuesta", () => {
    expect(LEIDAS.map((x) => [x.id, x.numero])).toEqual([["a", 1], ["b", 2], ["c", null], ["d", 1]]);
  });

  it("cada una dice lo que cambió de la anterior de su mismo Anexo", () => {
    expect(LEIDAS.map((x) => x.cambios?.map((c) => c.despues) ?? null)).toEqual([null, ["140 h"], null, null]);
  });

  it("la vigente es la última propuesta de ese Anexo", () => {
    expect(propuestaVigente(LEIDAS, "primero")?.id).toBe("b");
    expect(propuestaVigente(LEIDAS, "otro")).toBeNull();
  });

  it("en revisión, solo si lo último es una propuesta que ya no se le enseña", () => {
    // Renovando: ve el firmado, y la renovación ha vuelto a borrador
    expect(propuestaEnRevision(LEIDAS, "primero")?.id).toBe("d");
    // La tiene delante
    expect(propuestaEnRevision(LEIDAS, "renovado")).toBeNull();
    // Firmado y nada más
    expect(propuestaEnRevision(LEIDAS.slice(0, 3), null)).toBeNull();
    expect(propuestaEnRevision([], null)).toBeNull();
  });

  it("un comentario es de la propuesta que había al escribirlo", () => {
    expect(propuestaComentada(LEIDAS, "primero", "2027-01-02T09:00:00+00:00")).toBe(1);
    expect(propuestaComentada(LEIDAS, "primero", "2027-01-05T09:00:00+00:00")).toBe(2);
    expect(propuestaComentada(LEIDAS, "primero", "2026-12-31T09:00:00+00:00")).toBeNull();
  });
});

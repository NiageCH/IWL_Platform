import { describe, expect, it } from "vitest";
import { TIPOS_ADJUNTO, esTipoAdjunto, nombreArchivo, nombreGuardado } from "./adjuntos-candidatura";

describe("los adjuntos de una candidatura", () => {
  it("el nombre guardado dice qué es, y se puede volver al del archivo", () => {
    expect(nombreGuardado("deck", "ronda.pdf")).toBe("Deck · ronda.pdf");
    expect(nombreGuardado("otro", "cartas.pdf")).toBe("cartas.pdf");
    for (const t of TIPOS_ADJUNTO) expect(nombreArchivo(nombreGuardado(t, "a · b.pdf"))).toBe("a · b.pdf");
  });

  it("el NDA y las actas no llevan tipo: no son suyos", () => {
    expect(esTipoAdjunto(null)).toBe(false);
    expect(esTipoAdjunto("nda")).toBe(false);
    expect(esTipoAdjunto("business_plan")).toBe(true);
  });
});

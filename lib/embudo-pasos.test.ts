import { describe, expect, it } from "vitest";
import { PASOS_CORREGIBLES, avanceDe, estadoSinActa } from "@/lib/embudo";
import { problemaMensaje } from "@/lib/comite";

describe("los pasos que avanzan solos (REVISION, 25 dic)", () => {
  it("solo se corrige entre los de antes de la preselección", () => {
    expect(PASOS_CORREGIBLES.map((p) => p.codigo)).toEqual(["presentada", "en_revision", "reunion", "comite"]);
  });

  it("cada paso abierto dice qué lo hace avanzar; la firmada, nada", () => {
    for (const p of ["presentada", "en_revision", "reunion", "comite", "preseleccionada", "comite_seleccion", "acuerdo"] as const) {
      expect(avanceDe(p)?.texto).toBeTruthy();
    }
    expect(avanceDe("firmada")).toBeNull();
  });

  it("sin acta: a la semana se pregunta, a las dos está vencido", () => {
    expect([6, 7, 13, 14].map(estadoSinActa)).toEqual([null, "atencion", "atencion", "vencido"]);
  });
});

describe("el mensaje de un descarte, que sale solo", () => {
  it("no se manda vacío ni con un hueco sin rellenar", () => {
    expect(problemaMensaje("")).toMatch(/Hace falta/);
    expect(problemaMensaje("Hola, Marta:\n[El motivo, si es objetivo y ayuda.]\nUn saludo.")).toMatch(/hueco/);
    expect(problemaMensaje("Hola, Marta: gracias por presentaros.")).toBeNull();
  });
});

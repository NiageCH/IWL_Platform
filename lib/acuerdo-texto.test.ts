import { describe, expect, it } from "vitest";
import { registroAcuerdo } from "./acuerdo-pdf";
import { erroresPlantillaAcuerdo, faltanPorFirmar, problemaAcuerdoParaProponer, type FirmaAcuerdo } from "./acuerdo-texto";
import { cambiosAnexo } from "./anexo-cambios";

const PLANTILLA = "# Acuerdo\n\n### REUNIDOS\n\n{{startup}}, {{ sociedad }}, {{cif}}. Firman {{firmantes}} en {{lugar}}.\n";
const firma = (d: Partial<FirmaAcuerdo>): FirmaAcuerdo => ({
  id: "1", version_id: "v", parte: "fundadora", nombre: "Ana", calidad: "personal", documento: "00000000T", cargo: null,
  correo: "ana@ejemplo.test", profile_id: "p", contenido_hash: "abc", firmado_at: "2026-12-30T10:00:00Z", ip: null, ua: null, ...d,
});

describe("la plantilla del Acuerdo", () => {
  it("con sus marcadores, vale", () => {
    expect(erroresPlantillaAcuerdo(PLANTILLA)).toEqual([]);
    expect(problemaAcuerdoParaProponer(PLANTILLA)).toBeNull();
  });
  it("un marcador que no existe no se guarda, ni las cifras del Anexo", () => {
    expect(erroresPlantillaAcuerdo(`${PLANTILLA}\n{{equity}}`)[0]).toContain("{{equity}}");
  });
  it("con un hueco entre corchetes se guarda, pero no se usa", () => {
    expect(problemaAcuerdoParaProponer(`${PLANTILLA}\nEn [15] días.`)).toContain("[15]");
  });
});

describe("quién falta por firmar", () => {
  const firmantes = [
    { nombre: "Ana", calidad: "representante" },
    { nombre: "Ana", calidad: "personal" },
    { nombre: "Eva", calidad: "personal" },
  ];
  it("cada nombre una vez, y solo sale quien no ha firmado en todas sus calidades", () => {
    expect(faltanPorFirmar(firmantes, [])).toEqual(["Ana", "Eva"]);
    expect(faltanPorFirmar(firmantes, [firma({})])).toEqual(["Ana", "Eva"]);
    expect(faltanPorFirmar(firmantes, [firma({}), firma({ calidad: "representante" })])).toEqual(["Eva"]);
  });
  it("la firma de IWL no cuenta como la de ella aunque se llamen igual", () => {
    expect(faltanPorFirmar([firmantes[1]], [firma({ parte: "iwl" })])).toEqual(["Ana"]);
  });
});

describe("el registro del PDF", () => {
  const base = { compania: "Alba", acuerdo: { plantilla_version: 1, texto: "x", hash: "h" }, generado: "2026-12-30T10:00:00Z" };
  const dicho = (d: Parameters<typeof registroAcuerdo>[0]) => JSON.stringify(registroAcuerdo(d));
  it("a medias, dice quién falta y que no tiene efecto", () => {
    expect(dicho({ ...base, firmas: [firma({})], faltan: ["Eva"] })).toContain("Falta la firma de Eva y de Inception Woman Lab, S.L.: hasta entonces no tiene efecto");
  });
  it("con las dos partes, no falta nadie", () => {
    const r = dicho({ ...base, firmas: [firma({}), firma({ parte: "iwl", nombre: "Dirección", cargo: "Administradora" })], faltan: [] });
    expect(r).not.toContain("Falta la firma");
    expect(r).toContain("Dirección, Administradora");
  });
  it("firmado fuera, no dice que falte nadie", () => {
    expect(dicho({ ...base, firmas: [], faltan: ["Ana"], fuera: true })).not.toContain("Falta la firma");
  });
});

describe("qué ha cambiado", () => {
  const con = (hash: string, v = 1) => ({ acuerdo: { plantilla_version: v, texto: "x", hash } });
  it("dice que cambió el texto del Acuerdo, y calla si es el mismo", () => {
    expect(cambiosAnexo(con("a"), con("a"))).toEqual([]);
    expect(cambiosAnexo(con("a"), con("b", 2))[0]).toMatchObject({ campo: "Texto del Acuerdo", antes: "Texto de la versión 1" });
    expect(cambiosAnexo({}, con("a"))[0].antes).toBe("Se firmaba aparte");
  });
});

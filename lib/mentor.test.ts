import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { estadoAcuerdo, estadoDocumento, pasosMentor, situacionMentor, tieneAcceso, type DocumentoMentor } from "@/lib/mentor";
import { generarPdfMentor, registroMentor, type DatosMentorPdf } from "@/lib/mentor-pdf";
import {
  completarAcuerdoMentor,
  erroresPlantillaMentor,
  faltanEn,
  plantillaAnexoI,
  problemaMentorParaEnviar,
  type DatosAcuerdoMentor,
} from "@/lib/mentor-texto";
import { interpretarNda } from "@/lib/nda-formato";
import { estadoPersona } from "@/lib/personas";

const PLANTILLA = `# Acuerdo

En {{lugar}}, {{nombre_apellidos}}, con documento {{documento}} y domicilio en {{domicilio}}.

## 01 OBJETO

Uno.

### ANEXO I · PERFIL DEL MENTOR

**Contacto:** {{correo}} · {{telefono}}

**Trayectoria:** {{trayectoria}}

**Áreas:** {{areas}}

**Sectores:** {{sectores}}

**Disponibilidad:** {{disponibilidad}}

**Relaciones:** {{relaciones}}

**Perfil:** {{perfil_publico}}`;

const DATOS: DatosAcuerdoMentor = {
  nombre_apellidos: "Mar Prueba Dos",
  correo: "mar@x.test",
  lugar: "Málaga",
  documento: "00000000T",
  domicilio: "Calle Uno 1",
  telefono: "600",
  trayectoria: "Diez años en producto",
  areas: "Producto",
  sectores: ["HealthTech", "Otros"],
  otros_sectores: "Fintech",
  disponibilidad: "Dos tardes",
  relaciones: "Ninguna",
  perfil_publico: "",
};

describe("el texto del Acuerdo de mentor", () => {
  it("se completa con sus datos, sectores incluidos, y no dar perfil público es una respuesta", () => {
    const t = completarAcuerdoMentor(PLANTILLA, DATOS);
    expect(faltanEn(t)).toEqual([]);
    expect(t).toContain("**Sectores:** HealthTech, Otros (Fintech)");
    expect(t).toContain("**Perfil:** No indica");
  });

  it("dice qué falta", () => {
    expect(faltanEn(completarAcuerdoMentor(PLANTILLA, { ...DATOS, telefono: " ", sectores: [] }))).toEqual(["telefono", "sectores"]);
  });

  it("lo que escribe el mentor no cambia el documento: ni marcas, ni secciones, ni huecos", () => {
    const t = completarAcuerdoMentor(PLANTILLA, {
      ...DATOS,
      trayectoria: "Uno\n\n### CLÁUSULAS\n\n## 99 NADA\n\n**dos** [tres] {{documento}}",
    });
    expect(interpretarNda(t).filter((p) => p.tipo === "clausula")).toHaveLength(1);
    expect(interpretarNda(t).filter((p) => p.tipo === "seccion")).toHaveLength(1);
    expect(t).toContain("dos (tres) documento");
  });

  it("el Anexo I sustitutivo es la misma sección, con su rótulo por título", () => {
    const a = plantillaAnexoI(PLANTILLA);
    expect(a.startsWith("# ANEXO I · PERFIL DEL MENTOR")).toBe(true);
    expect(a).not.toContain("OBJETO");
    expect(plantillaAnexoI("# Sin anexo")).toBe("");
  });

  it("no se guarda con marcadores desconocidos ni sin Anexo I, y un corchete no deja firmar", () => {
    expect(erroresPlantillaMentor(PLANTILLA)).toEqual([]);
    expect(problemaMentorParaEnviar(PLANTILLA)).toBeNull();
    expect(erroresPlantillaMentor(PLANTILLA + "\n\n{{startup}}")[0]).toContain("{{startup}}");
    expect(erroresPlantillaMentor("# Solo\n\n## 01 UNO\n\nx")[0]).toContain("Anexo I");
    expect(problemaMentorParaEnviar(PLANTILLA + "\n\n[fecha]")).toContain("[fecha]");
  });
});

const doc = (d: Partial<DocumentoMentor>): DocumentoMentor => ({
  id: "1", tipo: "acuerdo", numero: 1, plantilla_id: "p", plantilla_version: 1, datos: DATOS,
  firmado_at: "2026-12-28T10:00:00Z", firmante_nombre: "Mar", contrafirmado_at: null, contrafirmante_nombre: null, retirado_at: null, ...d,
});
const AHORA = new Date("2027-01-01T10:00:00Z");

describe("en qué está un mentor", () => {
  it("recién invitado: sin acceso, y así se dice en la lista", () => {
    const s = situacionMentor([], null);
    expect(tieneAcceso(s)).toBe(false);
    expect(estadoPersona({ activa: true, haEntrado: false, mentor: s }).rotulo).toBe("Invitado · Acuerdo pendiente");
    expect(estadoPersona({ activa: false, haEntrado: false, mentor: s }).rotulo).toBe("Sin acceso");
  });

  it("firmado solo por él no abre nada; por los dos, sí", () => {
    const s = situacionMentor([doc({})], null);
    expect(tieneAcceso(s)).toBe(false);
    expect(pasosMentor(s, "2026-12-27").map((p) => Boolean(p.cuando))).toEqual([true, true, false]);
    const f = situacionMentor([doc({ contrafirmado_at: "2026-12-29T10:00:00Z" })], null);
    expect(tieneAcceso(f)).toBe(true);
    expect(estadoPersona({ activa: true, haEntrado: true, mentor: f }).rotulo).toBe("Activa");
  });

  it("el margen: sin plantilla no corre, con ella dura hasta su fecha", () => {
    expect(tieneAcceso(situacionMentor([], { hasta: null }), AHORA)).toBe(true);
    expect(tieneAcceso(situacionMentor([], { hasta: "2027-01-02T00:00:00Z" }), AHORA)).toBe(true);
    const pasado = situacionMentor([], { hasta: "2026-12-31T00:00:00Z" });
    expect(tieneAcceso(pasado, AHORA)).toBe(false);
    expect(estadoAcuerdo(pasado, AHORA)?.valor).toBe("vencido");
  });

  it("un Anexo I nuevo no vale hasta la contrafirma, y el anterior queda en el historial", () => {
    const acuerdo = doc({ contrafirmado_at: "2026-12-29T10:00:00Z" });
    const nuevo = doc({ id: "2", tipo: "anexo_i", numero: 2 });
    const antes = situacionMentor([acuerdo, nuevo], null);
    expect(antes.perfil?.id).toBe("1");
    expect(antes.pendiente?.id).toBe("2");
    const tercero = doc({ id: "3", tipo: "anexo_i", numero: 3, contrafirmado_at: "2027-02-01T10:00:00Z" });
    const despues = situacionMentor([acuerdo, { ...nuevo, contrafirmado_at: "2027-01-01T10:00:00Z" }, tercero], null);
    expect(despues.perfil?.id).toBe("3");
    expect(estadoDocumento(despues.documentos[1], despues).rotulo).toBe("Sustituido por otro");
    expect(estadoDocumento(despues.documentos[2], despues).valor).toBe("hecho");
  });
});

describe("el PDF", () => {
  const datos: DatosMentorPdf = {
    id: "d", texto: completarAcuerdoMentor(PLANTILLA, DATOS), hash: "f".repeat(64), version: 3, documento: "00000000T",
    mentor: { nombre: "Mar Prueba", correo: "mar@x.test", cuando: "2026-12-28T10:00:00Z", ip: "10.0.0.1", navegador: "X" },
    iwl: null, generado: "2026-12-28T10:00:00Z",
  };
  it("lleva en el registro nombre, documento, versión y hash, y dice si falta IWL", () => {
    const plano = JSON.stringify(registroMentor(datos));
    for (const x of ["Mar Prueba", "00000000T", "versión 3", "f".repeat(64), "Falta la firma de Inception Woman Lab"]) expect(plano).toContain(x);
    const firmado = JSON.stringify(registroMentor({ ...datos, iwl: { ...datos.mentor, nombre: "Quien firma", cargo: "Administradora" } }));
    expect(firmado).toContain("Quien firma, Administradora");
    expect(firmado).not.toContain("Falta la firma");
  });
  it("el Anexo I empieza en su página, y el registro en la suya", async () => {
    expect((await PDFDocument.load(await generarPdfMentor(datos))).getPageCount()).toBe(3);
  });
});

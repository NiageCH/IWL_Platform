import { describe, expect, it } from "vitest";
import {
  diasEntre,
  estaDetenido,
  pasoEnCurso,
  pasosDeOnboarding,
  textoRecordatorio,
  type DatosOnboarding,
  type Preseleccion,
} from "./onboarding";

const HOY = "2026-11-09";

const candidatura = (c: Partial<NonNullable<DatosOnboarding["candidatura"]>> = {}) => ({
  descartada: false,
  // Con cuenta, el NDA y el comité van por delante: es el orden de hoy
  ndaElla: "2026-09-01T09:00:00Z",
  entregas: null,
  comite: "2026-09-20",
  acuerdo: null,
  ...c,
});

const estados = (d: DatosOnboarding) =>
  pasosDeOnboarding(d, undefined, HOY).map((p) => `${p.clave}:${p.estado}`);

describe("los pasos del alta", () => {
  it("cuenta recién creada: el primer acceso está en curso, lo demás por hacer", () => {
    const pasos = pasosDeOnboarding(
      { cuentaCreada: "2026-11-08T10:00:00Z", primerAcceso: null, contrasenaCambiada: null, candidatura: candidatura() },
      undefined,
      HOY,
    );
    expect(pasos.slice(0, 3).every((p) => p.estado === "hecho")).toBe(true);
    expect(pasos[3]).toMatchObject({ clave: "primer_acceso", estado: "curso", dias: 1 });
    expect(pasos.slice(4).every((p) => p.estado === "pendiente")).toBe(true);
  });

  it("cuenta sin crear: nadie está parado, crearla es cosa de IWL", () => {
    const pasos = pasosDeOnboarding(
      { cuentaCreada: null, primerAcceso: null, contrasenaCambiada: null, candidatura: candidatura() },
      undefined,
      HOY,
    );
    expect(pasos.find((p) => p.clave === "cuenta")!.estado).toBe("pendiente");
    expect(pasoEnCurso(pasos)).toBeNull();
    expect(estaDetenido(pasos)).toBe(false);
  });

  it("cinco días en un paso pide atención, diez lo dan por vencido", () => {
    const con = (creada: string) =>
      pasosDeOnboarding(
        { cuentaCreada: creada, primerAcceso: null, contrasenaCambiada: null, candidatura: null },
        undefined,
        HOY,
      )[1].estado;
    expect(con("2026-11-05")).toBe("curso");
    expect(con("2026-11-04")).toBe("atencion");
    expect(con("2026-10-30")).toBe("vencido");
  });

  it("los umbrales salen de la configuración", () => {
    const pasos = pasosDeOnboarding(
      { cuentaCreada: "2026-11-07", primerAcceso: null, contrasenaCambiada: null, candidatura: null },
      { atencion_dias: 1, vencido_dias: 2 },
      HOY,
    );
    expect(pasos[1].estado).toBe("vencido");
  });

  it("los días cuentan desde que acabó el paso anterior, no desde el alta", () => {
    const pasos = pasosDeOnboarding(
      {
        cuentaCreada: "2026-10-01",
        primerAcceso: "2026-10-02",
        contrasenaCambiada: "2026-11-06T09:00:00Z",
        candidatura: candidatura(),
      },
      undefined,
      HOY,
    );
    expect(pasoEnCurso(pasos)).toMatchObject({ clave: "due_diligence", dias: 3, estado: "curso" });
  });

  it("el due diligence dice cuánto lleva, y se completa al entregarlo todo", () => {
    const dd = (cumplidas: number) =>
      pasosDeOnboarding(
        {
          cuentaCreada: "2026-11-01",
          primerAcceso: "2026-11-01",
          contrasenaCambiada: "2026-11-03",
          candidatura: candidatura({
            entregas: { cumplidas, total: 5, ultima: "2026-11-08" },
          }),
        },
        undefined,
        HOY,
      ).find((p) => p.clave === "due_diligence")!;

    // Seis días desde que eligió su contraseña, el 3: atención
    expect(dd(3)).toMatchObject({ estado: "atencion", detalle: "3 de 5", dias: 6 });
    expect(dd(5)).toMatchObject({ estado: "hecho", fecha: "2026-11-08" });
  });

  it("lo hecho fuera de la plataforma deja los pasos de antes en «No aplica»", () => {
    // Una compañía que ya estaba dentro: su NDA y su comité no pasaron por aquí
    expect(
      estados({
        cuentaCreada: "2026-10-01",
        primerAcceso: "2026-10-01",
        contrasenaCambiada: "2026-10-01",
        candidatura: candidatura({ ndaElla: null, comite: null, acuerdo: "2026-10-20" }),
      }),
    ).toEqual([
      "nda_ella:no_aplica",
      "comite:no_aplica",
      "cuenta:hecho",
      "primer_acceso:hecho",
      "contrasena:hecho",
      "due_diligence:no_aplica",
      "acuerdo:hecho",
    ]);
  });

  it("una descartada no tiene paso en curso ni avisa", () => {
    const pasos = pasosDeOnboarding(
      {
        cuentaCreada: "2026-10-01",
        primerAcceso: null,
        contrasenaCambiada: null,
        candidatura: candidatura({ descartada: true }),
      },
      undefined,
      HOY,
    );
    expect(pasoEnCurso(pasos)).toBeNull();
    expect(pasos.slice(3).every((p) => p.estado === "no_aplica")).toBe(true);
  });

  it("sin candidatura, el alta acaba en la contraseña", () => {
    const pasos = pasosDeOnboarding(
      { cuentaCreada: "2026-11-01", primerAcceso: "2026-11-01", contrasenaCambiada: "2026-11-02", candidatura: null },
      undefined,
      HOY,
    );
    expect(pasos.map((p) => p.clave)).toEqual(["cuenta", "primer_acceso", "contrasena"]);
    expect(pasoEnCurso(pasos)).toBeNull();
  });
});

describe("lo de alrededor", () => {
  it("los días son naturales, no de veinticuatro horas", () => {
    expect(diasEntre("2026-11-08", "2026-11-09")).toBe(1);
    expect(diasEntre("2026-11-09", "2026-11-09")).toBe(0);
    expect(diasEntre("2026-10-31", "2026-11-09")).toBe(9);
  });

  it("el recordatorio le habla a la persona por su nombre y dice qué falta", () => {
    const { cuerpo } = textoRecordatorio("primer_acceso", "Agustina Gómez", "https://ride.inceptionwlab.es");
    expect(cuerpo).toMatch(/^Hola, Agustina:/);
    expect(cuerpo).toContain("https://ride.inceptionwlab.es/entrar");
  });
});

describe("el alta con el NDA al principio (REVISION, 22 nov)", () => {
  const base = { cuentaCreada: null, primerAcceso: null, contrasenaCambiada: null };

  it("va en el orden de hoy: NDA, comité, cuenta y lo de después", () => {
    const pasos = pasosDeOnboarding(
      { ...base, candidatura: candidatura({ ndaElla: "2026-11-01T10:00:00Z" }) },
      undefined,
      HOY,
    );
    expect(pasos.map((p) => p.clave)).toEqual(["nda_ella", "comite", "cuenta", "primer_acceso", "contrasena", "due_diligence", "acuerdo"]);
    expect(pasos[0].nombre).toBe("NDA aceptado");
  });

  it("en idea, la revisión de entrada se llama diagnóstico, no due diligence", () => {
    const nombre = (revision: "diagnostico" | "due_diligence") =>
      pasosDeOnboarding({ ...base, candidatura: candidatura({ revision }) }, undefined, HOY).find(
        (p) => p.clave === "due_diligence",
      )?.nombre;
    expect(nombre("diagnostico")).toBe("Diagnóstico");
    expect(nombre("due_diligence")).toBe("Due diligence entregado");
  });

  describe("dice qué falta y quién lo hace (REVISION, 25 dic)", () => {
    const paso = (clave: string, preseleccion: Partial<Preseleccion>, resto = {}) =>
      pasosDeOnboarding(
        {
          ...base,
          candidatura: candidatura({
            ndaElla: "2026-11-01T10:00:00Z",
            preseleccion: { acta: "sin_acta", faltan: [], cerradaAt: null, toca: true, pasada: false, candidaturaId: "c1", ...preseleccion },
            ...resto,
          }),
          ...(resto as object),
        },
        undefined,
        HOY,
      ).find((p) => p.clave === clave)!;

    it("sin acta, que falta, con el botón para redactarla; antes de la reunión, nada", () => {
      expect(paso("comite", {})).toMatchObject({
        nota: "Falta el acta del comité de preselección",
        accion: { texto: "Redactar el acta", href: "/embudo/c1#comite" },
      });
      expect(paso("comite", { toca: false }).nota).toBeUndefined();
    });

    it("sin todas las firmas, los nombres de quien falta", () => {
      expect(paso("comite", { acta: "por_firmar", faltan: ["Laura Gil", "Ana Ruiz"] }).nota).toBe("Faltan las firmas de Laura Gil y Ana Ruiz");
      expect(paso("comite", { acta: "por_firmar", faltan: ["Laura Gil"] }).nota).toBe("Falta la firma de Laura Gil");
    });

    it("cerrada y sin cuenta, el botón para crearla; con cuenta, cuándo se le envió y adónde", () => {
      const cerrada = { acta: "cerrada" as const, cerradaAt: "2026-11-03T10:00:00Z" };
      expect(paso("cuenta", cerrada).accion).toEqual({ texto: "Crear su cuenta", href: "/embudo/c1#acceso" });
      const conCuenta = (estado: "enviado" | "retenido" | "sin_enviar") =>
        paso("cuenta", cerrada, { cuentaCreada: "2026-11-03T10:00:00Z", acceso: { estado, cuando: "2026-11-03T10:00:00Z", correo: "ella@ejemplo.test", error: "el proveedor no responde." } });
      const suFicha = { texto: "Ver su acceso", href: "/embudo/c1#acceso" };
      expect(conCuenta("enviado").nota).toBe("Acceso enviado el 3 nov a las 11:00 a ella@ejemplo.test · Enviado");
      expect(conCuenta("enviado").accion).toBeUndefined();
      expect(conCuenta("retenido")).toMatchObject({
        nota: "Acceso del 3 nov a las 11:00 para ella@ejemplo.test · Retenido por el modo pruebas",
        accion: suFicha,
      });
      expect(conCuenta("sin_enviar")).toMatchObject({
        nota: "Acceso del 3 nov a las 11:00 para ella@ejemplo.test · No ha salido: el proveedor no responde",
        accion: suFicha,
      });
      // Con cuenta y sin ningún correo: no le ha llegado nada, y se dice
      expect(paso("cuenta", cerrada, { cuentaCreada: "2026-11-03T10:00:00Z", acceso: null })).toMatchObject({
        nota: expect.stringMatching(/No consta ningún correo/),
        accion: suFicha,
      });
    });
  });
});

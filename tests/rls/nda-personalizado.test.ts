import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { USUARIOS, clienteServicio, entrarComo } from "./clientes";

/**
 * Los marcadores de la plantilla: uno desconocido no deja guardarla, y la
 * fecha de efecto no es un marcador. Con una versión solo de una candidatura
 * recién creada: la genérica no se toca, porque las versiones no se borran.
 */

const COHORTE = "00000000-0000-0000-0003-000000000001";
const SELLO = crypto.randomUUID().slice(0, 8);
const CORREO = `rls.nda.pers.${SELLO}@ejemplo.test`;
const RELLENO = " Texto de prueba, que no es un NDA.".repeat(8);

let candidaturaId = "";

async function versionPropia(texto: string) {
  const admin = await entrarComo(USUARIOS.admin);
  return admin
    .from("nda_plantillas")
    .insert({ texto, version: 0, hash: "", candidatura_id: candidaturaId })
    .select("id")
    .single();
}

beforeAll(async () => {
  const servicio = clienteServicio();
  const { data: c } = await servicio
    .from("candidaturas")
    .insert({
      cohort_id: COHORTE,
      nombre: `RLS NDA Pers ${SELLO}`,
      contacto_nombre: "Candidata",
      contacto_email: CORREO,
      estado: "en_revision",
    })
    .select("id")
    .single();
  candidaturaId = c!.id;
});

afterAll(async () => {
  await clienteServicio().from("candidaturas").delete().eq("id", candidaturaId);
});

describe("la plantilla", () => {
  it("la fecha de efecto no es un marcador: no deja guardarla, y dice por qué", async () => {
    const { error } = await versionPropia(`Con efecto desde {{fecha_efecto}}.${RELLENO}`);
    expect(error?.message).toMatch(/La fecha de efecto no va en el texto/);
  });

  it("un marcador desconocido no deja guardarla", async () => {
    const { error } = await versionPropia(`Hola {{nombre_fundadora}}.${RELLENO}`);
    expect(error?.message).toMatch(/nombre_fundadora/);
  });
});

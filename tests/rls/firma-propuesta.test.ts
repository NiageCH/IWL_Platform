import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import postgres from "postgres";
import { USUARIOS, clienteServicio, entrarComo } from "./clientes";
import { ACUERDO_DE_PRUEBA, preseleccionadaQueEntra } from "../e2e/entrada";

/**
 * Quién firma el Acuerdo de una propuesta, qué copia y quién lo ve
 * (REVISION, 30 dic). Con dos firmantes, que es donde se puede colar una
 * firma ajena, y entrando como ellas.
 */

const servicio = clienteServicio();
const sql = postgres(process.env.SUPABASE_DB_URL || "postgresql://postgres:postgres@127.0.0.1:54322/postgres", { max: 1, onnotice: () => {} });
const OTRA = `rls.firma.otra.${Date.now()}@ejemplo.test`;

let c: Awaited<ReturnType<typeof preseleccionadaQueEntra>>;
let plantilla: string;
let anexo: string;
let otra: string;
let ella: SupabaseClient;
let contrafirmanteAntes: unknown;

const vigente = async () =>
  (await servicio.from("anexo_versiones").select("id, contenido").eq("annex_id", anexo).eq("momento", "propuesto")
    .order("created_at", { ascending: false }).limit(1).single()).data!;
const firmar = async (extra: Record<string, unknown> = {}) =>
  servicio.rpc("firmar_propuesta", {
    p_version: (await vigente()).id, p_profile: c.cuenta, p_nombre: c.persona, p_documento: "00000000T", p_ip: "10.0.0.1", p_ua: "vitest", ...extra,
  });
const contrafirmar = async (quien: string) =>
  servicio.rpc("contrafirmar_propuesta", {
    p_version: (await vigente()).id, p_profile: quien, p_stage: "pre_semilla", p_tech_profile: "software", p_ip: "10.0.0.2", p_ua: "vitest",
  });
const proponer = () => servicio.from("annexes").update({ status: "propuesto" }).eq("id", anexo);
const aceptar = async () => ella.rpc("aceptar_anexo", { p_anexo: anexo, p_version: (await vigente()).id });
const avisos = async () =>
  (await servicio.from("avisos").select("id").eq("company_id", c.compania).eq("tipo", "anexo_aceptado").is("cerrado_at", null)).data!.length;

beforeAll(async () => {
  c = await preseleccionadaQueEntra("FirmaRls");
  plantilla = (await servicio.from("acuerdo_plantillas").insert({ version: 0, texto: ACUERDO_DE_PRUEBA, hash: "" }).select("id").single()).data!.id;
  contrafirmanteAntes = (await servicio.from("platform_settings").select("value").eq("key", "mentor_contrafirmante").single()).data!.value;
  await servicio.from("platform_settings").update({ value: { profile_id: c.admin, nombre: "Quien firma", cargo: "Administradora" } }).eq("key", "mentor_contrafirmante");

  otra = (await servicio.auth.admin.createUser({ email: OTRA, email_confirm: true, password: "iwl-local-2026" })).data.user!.id;
  await servicio.from("profiles").update({ role: "fundadora", full_name: "Socia Dos" }).eq("id", otra);
  await servicio.from("company_members").insert({ company_id: c.compania, profile_id: otra, member_role: "fundadora" });
  await servicio.auth.admin.updateUserById(c.cuenta, { password: "iwl-local-2026" });
  ella = await entrarComo(c.correo);

  await servicio.from("roadmap_stages").insert({ company_id: c.compania, name: "De idea a MVP", objective: "Validar", order_index: 1, tramo: 1, starts_on: "2027-01-01", ends_on: "2027-06-30" });
  anexo = (await servicio.from("annexes").insert({ company_id: c.compania, version: 1, duration_months: 12, committed_hours: 120, equity_pct: 3 }).select("id").single()).data!.id;
  const { error } = await servicio.from("annexes")
    .update({ status: "propuesto", firmantes: [{ nombre: c.persona, calidad: "personal" }, { nombre: "Socia Dos", calidad: "personal" }] })
    .eq("id", anexo);
  expect(error).toBeNull();
});

afterAll(async () => {
  await servicio.from("platform_settings").update({ value: contrafirmanteAntes }).eq("key", "mentor_contrafirmante");
  await c?.limpiar();
  if (otra) await servicio.auth.admin.deleteUser(otra);
  await sql.begin(async (tx) => {
    await tx`set local session_replication_role = replica`;
    await tx`delete from acuerdo_plantillas where id = ${plantilla}`;
  });
  await sql.end();
});

describe("la plantilla", () => {
  it("la guarda dirección, no el equipo; ella no la lee, y nadie la edita", async () => {
    const fila = { version: 0, texto: `${ACUERDO_DE_PRUEBA} otra`, hash: "" };
    expect((await (await entrarComo(USUARIOS.equipoIwl)).from("acuerdo_plantillas").insert(fila)).error?.code).toBe("42501");
    expect((await ella.from("acuerdo_plantillas").select("id")).data).toEqual([]);
    expect((await servicio.from("acuerdo_plantillas").update({ texto: "otro" }).eq("id", plantilla)).error?.message).toContain("no se edita");
    expect((await servicio.from("acuerdo_plantillas").delete().eq("id", plantilla)).error?.message).toContain("no se edita ni se borra");
  });
});

describe("la copia de la propuesta", () => {
  it("lleva el Acuerdo completado, y ella lo lee con su sesión", async () => {
    const { data } = await ella.from("anexo_versiones").select("contenido").eq("annex_id", anexo).single();
    const { acuerdo } = data!.contenido as { acuerdo: { texto: string } };
    expect(acuerdo.texto).toContain(`${c.nombre}, sociedad pendiente de constituir, con CIF pendiente de constituir`);
    expect(acuerdo.texto).toContain(`${c.persona}, a título personal; Socia Dos, a título personal`);
    expect(acuerdo.texto).not.toContain("{{");
  });
});

describe("firmar", () => {
  it("no antes de aceptarla", async () => {
    expect((await firmar()).error?.message).toContain("ha cambiado");
    expect((await aceptar()).error).toBeNull();
  });

  it("aceptada, a dirección todavía no le toca", async () => expect(await avisos()).toBe(0));

  it("con su sesión no se llama a la función ni se escribe la tabla", async () => {
    const v = (await vigente()).id;
    const args = { p_version: v, p_profile: otra, p_nombre: "Socia Dos", p_documento: "x1234567", p_ip: "", p_ua: "" };
    expect((await ella.rpc("firmar_propuesta", args)).error?.code).toBe("42501");
    expect((await ella.from("anexo_firmas").insert({
      company_id: c.compania, annex_id: anexo, version_id: v, parte: "iwl", nombre: "Yo", calidad: "representante", contenido_hash: "x",
    })).error?.code).toBe("42501");
  });

  it("solo alguien de esa compañía, con un nombre de la propuesta y su documento", async () => {
    expect((await firmar({ p_profile: c.admin })).error?.message).toContain("el equipo fundador");
    expect((await firmar({ p_nombre: "Otra Persona" })).error?.message).toContain("no está entre quienes firman");
    expect((await firmar({ p_documento: " " })).error).not.toBeNull();
  });

  it("cada una una vez, y nadie firma por la otra", async () => {
    expect((await firmar()).error).toBeNull();
    expect((await firmar()).error?.message).toContain("ya ha firmado");
    expect((await firmar({ p_nombre: "Socia Dos" })).error?.message).toContain("Ya has firmado con esta cuenta");
  });

  it("IWL no firma mientras falte alguien", async () => {
    expect(await avisos()).toBe(0);
    expect((await contrafirmar(c.admin)).error?.message).toContain("Falta que firmen todas");
  });

  it("la firma se ata a la copia: con otra propuesta, no vale", async () => {
    await servicio.from("annexes").update({ status: "borrador" }).eq("id", anexo);
    expect((await proponer()).error).toBeNull();
    expect((await aceptar()).error).toBeNull();
    expect((await firmar({ p_profile: otra, p_nombre: "Socia Dos" })).error).toBeNull();
    expect((await contrafirmar(c.admin)).error?.message).toContain("Falta que firmen todas");
    expect((await firmar()).error).toBeNull();
    expect(await avisos()).toBe(1);
  });

  it("las firmas las ven ellas e IWL, no una fundadora de otra compañía ni un mentor", async () => {
    const cuantas = async (cliente: SupabaseClient) => (await cliente.from("anexo_firmas").select("id").eq("annex_id", anexo)).data!.length;
    expect(await cuantas(ella)).toBe(3);
    expect(await cuantas(await entrarComo(USUARIOS.admin))).toBe(3);
    expect(await cuantas(await entrarComo(USUARIOS.fundadoraMarea))).toBe(0);
    expect(await cuantas(await entrarComo("mentor@iwl.test"))).toBe(0);
  });

  it("ni la clave de servicio edita o borra una firma", async () => {
    expect((await servicio.from("anexo_firmas").update({ nombre: "Otra" }).eq("annex_id", anexo)).error?.message).toContain("no se edita");
    expect((await servicio.from("anexo_firmas").delete().eq("annex_id", anexo)).error?.message).toContain("no se borra");
  });
});

describe("contrafirmar", () => {
  it("solo la persona elegida", async () => {
    const equipo = (await servicio.from("profiles").select("id").eq("email", USUARIOS.equipoIwl).single()).data!.id;
    expect((await contrafirmar(equipo)).error?.message).toContain("quien firma por IWL");
  });

  it("pasa a incubación y congela el mismo texto que se aceptó", async () => {
    const aceptada = (await vigente()).contenido as { acuerdo: unknown };
    const { error } = await contrafirmar(c.admin);
    expect(error).toBeNull();
    expect((await servicio.from("companies").select("tramo").eq("id", c.compania).single()).data!.tramo).toBe("incubacion");
    const { data } = await servicio.from("anexo_versiones").select("contenido").eq("annex_id", anexo).eq("momento", "firmado").single();
    expect((data!.contenido as { acuerdo: unknown }).acuerdo).toEqual(aceptada.acuerdo);
    expect(await avisos()).toBe(0);
    const { data: rastro } = await servicio.from("activity_log").select("actor_id").eq("company_id", c.compania).eq("action", "acuerdo_firmado").single();
    expect(rastro!.actor_id).toBe(c.admin);
  });
});

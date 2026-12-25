import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { USUARIOS, clienteServicio, entrarComo } from "./clientes";

/**
 * Cada paso del embudo avanza solo, con la acción que lo cumple (REVISION,
 * 25 dic): abrirla, proponer la primera reunión, guardar el acta, firmarla.
 * Nadie lo mueve a mano; dirección lo corrige, con motivo.
 */

const COHORTE = "00000000-0000-0000-0003-000000000001";
const SELLO = crypto.randomUUID().slice(0, 8);
const servicio = clienteServicio();
const creadas: string[] = [];
let equipo: SupabaseClient;
let admin: SupabaseClient;

async function nueva(extra: Record<string, unknown> = {}) {
  const { data, error } = await servicio
    .from("candidaturas")
    .insert({
      cohort_id: COHORTE,
      nombre: `RLS Pasos ${SELLO} ${creadas.length}`,
      contacto_nombre: "Fundadora de Prueba",
      contacto_email: `rls.pasos.${SELLO}.${creadas.length}@ejemplo.test`,
      estado: "presentada",
      estado_declarado: "facturando",
      ...extra,
    })
    .select("id")
    .single();
  if (error) throw error;
  creadas.push(data.id);
  return data.id as string;
}

const estado = async (id: string) =>
  (await servicio.from("candidaturas").select("estado").eq("id", id).single()).data!.estado as string;

/** El último cambio de paso, con su porqué y quién lo provocó */
const ultimo = async (id: string) =>
  (
    await servicio
      .from("candidatura_eventos")
      .select("desde, hasta, titulo, created_by")
      .eq("candidatura_id", id)
      .eq("tipo", "cambio_estado")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
  ).data;

const franja = (dias: number) => {
  const d = new Date(Date.now() + dias * 86_400_000);
  return { inicio: d.toISOString(), fin: new Date(d.getTime() + 1_800_000).toISOString() };
};

const proponer = (cliente: SupabaseClient, id: string) =>
  cliente.from("candidatura_reuniones").insert({
    candidatura_id: id,
    estado: "propuesta",
    propuesta_de: "iwl",
    formato: "videollamada",
    enlace: "https://meet.test/x",
    franjas: [franja(3), franja(4)],
  });

const acta = (cliente: SupabaseClient, id: string, extra: Record<string, unknown> = {}) =>
  cliente
    .from("comite_actas")
    .insert({ candidatura_id: id, resumen: "Encaja con la cohorte", decision: "preseleccionada", estadio: "facturando", ...extra })
    .select("id")
    .single();

beforeAll(async () => {
  [equipo, admin] = await Promise.all([entrarComo(USUARIOS.equipoIwl), entrarComo(USUARIOS.admin)]);
});

afterAll(async () => {
  for (const id of creadas) {
    const { data: c } = await servicio.from("candidaturas").select("company_id").eq("id", id).maybeSingle();
    await servicio.from("candidaturas").delete().eq("id", id);
    if (c?.company_id) await servicio.from("companies").delete().eq("id", c.company_id);
  }
});

describe("el recorrido entero, sin mover nada a mano", () => {
  it("abrir, reunirse y guardar el acta la llevan a comité; firmarla, a Preseleccionada", async () => {
    const id = await nueva();
    await servicio.from("nda_firmas").insert({ candidatura_id: id, modo: "casilla" });

    expect((await equipo.rpc("abrir_candidatura", { p_candidatura: id })).data).toBe(true);
    expect(await estado(id)).toBe("en_revision");
    expect((await ultimo(id))!.titulo).toMatch(/abrió la ficha$/);
    // La segunda vez no hace nada
    expect((await admin.rpc("abrir_candidatura", { p_candidatura: id })).data).toBe(false);

    expect((await proponer(equipo, id)).error).toBeNull();
    expect(await estado(id)).toBe("reunion");
    expect((await ultimo(id))!.titulo).toMatch(/propuso la primera reunión$/);

    const { data: a, error } = await acta(equipo, id);
    expect(error).toBeNull();
    expect(await estado(id)).toBe("comite");
    expect((await ultimo(id))!.titulo).toMatch(/guardó el acta del comité de preselección$/);

    const { data: yo } = await servicio.from("profiles").select("id").eq("email", USUARIOS.admin).single();
    await servicio.from("comite_firmas").insert({ acta_id: a!.id, profile_id: yo!.id });
    const { data: cerrada } = await servicio.rpc("firmar_acta", { p_acta: a!.id, p_profile: yo!.id, p_ip: "1.2.3.4", p_ua: "prueba" });
    expect(cerrada).toBe(true);
    expect(await estado(id)).toBe("preseleccionada");
    // Firma el servidor con la clave de servicio, y aun así consta quién
    expect(await ultimo(id)).toMatchObject({ titulo: "firmaron todos el acta del comité de preselección", created_by: yo!.id });
  });

  it("borrar el borrador del acta la devuelve a donde estaba", async () => {
    const id = await nueva({ estado: "en_revision" });
    const { data: a } = await acta(equipo, id);
    expect(await estado(id)).toBe("comite");
    expect((await equipo.from("comite_actas").delete().eq("id", a!.id)).error).toBeNull();
    expect(await estado(id)).toBe("en_revision");
  });

  it("la que no ha pasado el filtro ni se empieza a revisar al abrirla ni se mueve por una reunión", async () => {
    const id = await nueva({ filtro: "no_pasa", filtro_motivo: "Prueba" });
    expect((await equipo.rpc("abrir_candidatura", { p_candidatura: id })).data).toBe(false);
    expect((await proponer(equipo, id)).error).toBeNull();
    expect(await estado(id)).toBe("presentada");
  });

  it("abrir una candidatura es de IWL", async () => {
    const id = await nueva();
    const ajena = await entrarComo(USUARIOS.fundadoraMarea);
    expect((await ajena.rpc("abrir_candidatura", { p_candidatura: id })).error?.code).toBe("42501");
    expect(await estado(id)).toBe("presentada");
  });
});

describe("a mano no se mueve", () => {
  it("ni el equipo ni dirección, con un cambio directo", async () => {
    const id = await nueva({ estado: "en_revision" });
    for (const cliente of [equipo, admin]) {
      const { error } = await cliente.from("candidaturas").update({ estado: "comite" }).eq("id", id);
      expect(error?.message).toMatch(/El paso cambia solo/);
    }
    expect(await estado(id)).toBe("en_revision");
  });

  it("descartar y reabrir sí, y se reabre donde se quedó, no donde se quiera", async () => {
    const id = await nueva({ estado: "reunion" });
    const { error } = await equipo
      .from("candidaturas")
      .update({ estado: "descartada", descartada_desde: "reunion", descartada_at: new Date().toISOString(), descartada_motivo: "Sin validación" })
      .eq("id", id);
    expect(error).toBeNull();
    expect((await equipo.from("candidaturas").update({ estado: "acuerdo" }).eq("id", id)).error?.message).toMatch(/El paso cambia solo/);
    expect((await equipo.from("candidaturas").update({ estado: "reunion" }).eq("id", id)).error).toBeNull();
    expect((await ultimo(id))!.titulo).toBe("se reabrió donde se quedó");
  });
});

describe("corregir el paso", () => {
  const corregir = (c: SupabaseClient, id: string, p_estado: string, p_motivo = "Se movió por error") =>
    c.rpc("corregir_paso", { p_candidatura: id, p_estado, p_motivo });

  it("solo dirección, con motivo, y queda escrito", async () => {
    const id = await nueva({ estado: "comite" });
    expect((await corregir(equipo, id, "reunion")).error?.code).toBe("42501");
    expect((await corregir(admin, id, "reunion", " ")).error?.message).toMatch(/por qué/);
    expect((await corregir(admin, id, "reunion")).error).toBeNull();
    expect(await estado(id)).toBe("reunion");
    expect((await ultimo(id))!.titulo).toMatch(/corrigió el paso\. Se movió por error$/);
  });

  it("no lleva a los pasos que dan las actas y las firmas", async () => {
    const id = await nueva({ estado: "comite" });
    for (const p of ["preseleccionada", "comite_seleccion", "acuerdo", "firmada", "descartada"]) {
      expect((await corregir(admin, id, p)).error?.message).toMatch(/lo dan las actas y las firmas/);
    }
    expect(await estado(id)).toBe("comite");
  });

  it("corregida a Presentada, volver a abrirla no deshace la corrección", async () => {
    const id = await nueva();
    await equipo.rpc("abrir_candidatura", { p_candidatura: id });
    expect((await corregir(admin, id, "presentada")).error).toBeNull();
    expect((await admin.rpc("abrir_candidatura", { p_candidatura: id })).data).toBe(false);
    expect(await estado(id)).toBe("presentada");
  });
});

describe("la cuenta que se crea sola", () => {
  it("no le cambia el papel a alguien de IWL que figure como contacto", async () => {
    const id = await nueva({ estado: "preseleccionada" });
    const { data: mentor } = await servicio.from("profiles").select("id").eq("email", USUARIOS.mentorProducto).single();
    const { error } = await admin.rpc("dar_acceso_candidatura", { p_candidatura: id, p_profile: mentor!.id });
    expect(error?.message).toMatch(/cuenta de IWL/);
    const { data: despues } = await servicio.from("profiles").select("role").eq("id", mentor!.id).single();
    expect(despues!.role).toBe("mentor");
  });
});

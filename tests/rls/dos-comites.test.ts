import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { USUARIOS, clienteServicio, entrarComo, ponerHoja } from "./clientes";

/**
 * El proceso de los dos comités, de punta a punta (REVISION, 23 y 24 dic):
 *
 *   NDA aceptado al principio → comité de preselección → preseleccionada,
 *   con compañía y cuenta → due diligence → comité de selección («entra»)
 *   → propuesta de Acuerdo → aceptada por ella → firmada → en la cartera.
 *
 * Es la condición que puso Rodrigo para borrar la decisión de
 * incorporación en la misma migración (punto 6): si este camino pasa, el
 * acta de selección la sustituye entera.
 *
 * Cada paso lo da quien lo da en la aplicación, con su sesión: el equipo
 * convoca el comité con todo validado, ella acepta, el equipo firma. La
 * clave de servicio solo prepara lo que en la aplicación llega por otro
 * camino (el NDA aceptado en /presentarse) y firma las actas, como en
 * `comite.test.ts`.
 */

const URL = process.env.SUPABASE_URL ?? "http://127.0.0.1:54321";
const ANON_KEY = process.env.SUPABASE_ANON_KEY ?? "";
const COHORTE = "00000000-0000-0000-0003-000000000001";
const SELLO = crypto.randomUUID().slice(0, 8);
const CORREO = `rls.dos.comites.${SELLO}@ejemplo.test`;
const CLAVE = "una-clave-de-dos-comites-31";

const servicio = clienteServicio();
let candidatura = "";
let compania = "";
let candidataId = "";
let anexo = "";
let actaSeleccion = "";
let ella: SupabaseClient;

async function perfil(email: string) {
  const { data } = await servicio.from("profiles").select("id").eq("email", email).single();
  return data!.id as string;
}

async function estado() {
  const { data } = await servicio.from("candidaturas").select("estado, company_id").eq("id", candidatura).single();
  return data as { estado: string; company_id: string | null };
}

const firmar = (acta: string, profile: string) =>
  servicio.rpc("firmar_acta", { p_acta: acta, p_profile: profile, p_ip: "1.2.3.4", p_ua: "prueba" });

beforeAll(async () => {
  const { data, error } = await servicio
    .from("candidaturas")
    .insert({
      cohort_id: COHORTE,
      nombre: `RLS Dos comités ${SELLO}`,
      contacto_nombre: "Fundadora de Prueba",
      contacto_email: CORREO,
      estado: "comite",
      estado_declarado: "facturando",
      situacion_societaria: "sin_constituir",
    })
    .select("id")
    .single();
  if (error) throw error;
  candidatura = data.id;

  // El NDA, aceptado al presentarse: va antes que todo lo demás
  const { error: nda } = await servicio.from("nda_firmas").insert({ candidatura_id: candidatura, modo: "casilla" });
  if (nda) throw nda;
});

afterAll(async () => {
  // Lo creado se borra: primero la candidatura, que no quede firmada sin compañía
  if (candidatura) await servicio.from("candidaturas").delete().eq("id", candidatura);
  if (compania) await servicio.from("companies").delete().eq("id", compania);
  if (candidataId) await servicio.auth.admin.deleteUser(candidataId);
});

describe("de la candidatura al Acuerdo, por los dos comités", () => {
  it("el comité de preselección crea la compañía, preseleccionada y fuera de la cartera", async () => {
    const [admin, mentor] = [await perfil(USUARIOS.admin), await perfil(USUARIOS.mentorProducto)];
    const { data: acta, error } = await servicio
      .from("comite_actas")
      .insert({
        candidatura_id: candidatura,
        resumen: "Encaja con la cohorte",
        decision: "preseleccionada",
        estadio: "facturando",
        estadio_propuesto: "facturando",
        mentor_principal_id: mentor,
      })
      .select("id, tipo")
      .single();
    expect(error).toBeNull();
    expect(acta!.tipo).toBe("preseleccion");
    await servicio.from("comite_firmas").insert({ acta_id: acta!.id, profile_id: admin });
    expect((await firmar(acta!.id, admin)).data).toBe(true);

    const c = await estado();
    expect(c.estado).toBe("preseleccionada");
    compania = c.company_id!;
    const { data: co } = await servicio.from("companies").select("tramo, archived_at").eq("id", compania).single();
    expect(co).toEqual({ tramo: "entrada", archived_at: null });

    // Su mentora la ve; una fundadora ajena, no
    const mentora = await entrarComo(USUARIOS.mentorProducto);
    expect((await mentora.from("companies").select("id").eq("id", compania)).data).toHaveLength(1);
    const ajena = await entrarComo(USUARIOS.fundadoraMarea);
    expect((await ajena.from("companies").select("id").eq("id", compania)).data).toEqual([]);
  });

  it("con cuenta, entra como su fundadora y ve su due diligence", async () => {
    const { data: u } = await servicio.auth.admin.createUser({ email: CORREO, password: CLAVE, email_confirm: true });
    candidataId = u!.user!.id;
    const equipo = await entrarComo(USUARIOS.equipoIwl);
    expect((await equipo.rpc("dar_acceso_candidatura", { p_candidatura: candidatura, p_profile: candidataId })).error).toBeNull();

    ella = createClient(URL, ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    expect((await ella.auth.signInWithPassword({ email: CORREO, password: CLAVE })).error).toBeNull();
    const { data: puntos } = await ella.from("dd_items").select("id").eq("company_id", compania).eq("is_required", true);
    expect(puntos!.length).toBeGreaterThan(0);

    // Las actas son de IWL: ni las lee ni se convoca un comité
    expect((await ella.from("comite_actas").select("id").eq("candidatura_id", candidatura)).data).toEqual([]);
    const { error } = await ella
      .from("comite_actas")
      .insert({ candidatura_id: candidatura, tipo: "seleccion", decision: "entra", resumen: "Yo misma" });
    expect(error).not.toBeNull();
  });

  it("el equipo no convoca el comité de selección hasta que lo obligatorio está validado", async () => {
    const equipo = await entrarComo(USUARIOS.equipoIwl);
    const { error: pronto } = await equipo
      .from("comite_actas")
      .insert({ candidatura_id: candidatura, tipo: "seleccion", decision: "entra", resumen: "Demasiado pronto" });
    expect(pronto?.message).toMatch(/lo convoca dirección/);

    const { error: validar } = await equipo
      .from("dd_items")
      .update({ status: "validado" })
      .eq("company_id", compania)
      .eq("is_required", true)
      .not("status", "in", "(validado,no_aplica)");
    expect(validar).toBeNull();
    expect((await equipo.rpc("pendientes_seleccion", { p_company: compania })).data).toBe(0);

    const { data, error } = await equipo
      .from("comite_actas")
      .insert({ candidatura_id: candidatura, tipo: "seleccion", decision: "entra", resumen: "Due diligence completo" })
      .select("id, faltaban, advertencia_motivo")
      .single();
    expect(error).toBeNull();
    expect(data).toMatchObject({ faltaban: 0, advertencia_motivo: null });
    actaSeleccion = data!.id;
    expect((await estado()).estado).toBe("comite_seleccion");
  });

  it("sin el acta firmada por todos no se le propone el Acuerdo", async () => {
    const admin = await entrarComo(USUARIOS.admin);
    await servicio.from("comite_firmas").insert([
      { acta_id: actaSeleccion, profile_id: await perfil(USUARIOS.admin) },
      { acta_id: actaSeleccion, profile_id: await perfil(USUARIOS.equipoIwl) },
    ]);
    // Sin sociedad, proponer pide la fecha de «Constituir la sociedad» (eso se prueba en construccion.test.ts)
    await servicio.from("milestones").update({ due_date: "2027-03-01" }).eq("company_id", compania).eq("origin", "societario");

    const { data: a } = await admin
      .from("annexes")
      .insert({ company_id: compania, version: 1, duration_months: 12, committed_hours: 120, equity_pct: 3 })
      .select("id")
      .single();
    anexo = a!.id;
    const proponer = () =>
      admin
        .from("annexes")
        .update({ status: "propuesto", firmantes: [{ nombre: "Fundadora de Prueba", calidad: "personal" }] })
        .eq("id", anexo);
    expect((await proponer()).error?.message).toMatch(/comité de selección tiene que decir que entra/);

    // Firma uno: todavía no
    expect((await firmar(actaSeleccion, await perfil(USUARIOS.admin))).data).toBe(false);
    expect((await proponer()).error?.message).toMatch(/comité de selección tiene que decir que entra/);

    // Firman todos: «entra», y pasa a la propuesta de Acuerdo
    expect((await firmar(actaSeleccion, await perfil(USUARIOS.equipoIwl))).data).toBe(true);
    expect((await estado()).estado).toBe("acuerdo");
    const { data: ev } = await servicio
      .from("candidatura_eventos")
      .select("titulo")
      .eq("candidatura_id", candidatura)
      .eq("titulo", "Acta del comité de selección firmada · entra");
    expect(ev).toHaveLength(1);

    await ponerHoja(compania);
    expect((await proponer()).error).toBeNull();
  });

  it("ella la acepta, el equipo firma, y pasa a la cartera como seleccionada", async () => {
    const { data: propuesta } = await ella.from("anexo_versiones").select("id").eq("annex_id", anexo).single();
    expect((await ella.rpc("aceptar_anexo", { p_anexo: anexo, p_version: propuesta!.id })).error).toBeNull();

    const equipo = await entrarComo(USUARIOS.equipoIwl);
    const { error } = await equipo.rpc("firmar_acuerdo", {
      p_company: compania,
      p_stage: "pre_semilla",
      p_tech_profile: "software",
      p_firmado_on: "2026-12-24",
    });
    expect(error).toBeNull();

    const { data: co } = await servicio.from("companies").select("tramo").eq("id", compania).single();
    expect(co!.tramo).toBe("incubacion");
    expect((await estado()).estado).toBe("firmada");
  });

  it("y la decisión de incorporación ya no existe", async () => {
    const { error } = await servicio.from("decisiones_incorporacion").select("id").limit(1);
    expect(error).not.toBeNull();
  });
});

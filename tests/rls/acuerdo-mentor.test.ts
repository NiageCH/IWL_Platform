import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import postgres from "postgres";
import { COMPANIAS, USUARIOS, clienteServicio, entrarComo } from "./clientes";

/**
 * Hasta que firman las dos partes, un mentor no ve ni toca nada de ninguna
 * compañía (REVISION, 28 dic). Se entra como él: con la clave de servicio
 * estaría en verde aunque la puerta no cerrara.
 *
 * Con un mentor recién creado. Los de la semilla ya tienen su Acuerdo, así
 * que ninguno enseña lo que ve uno nuevo.
 */

const servicio = clienteServicio();
const sql = postgres(process.env.SUPABASE_DB_URL || "postgresql://postgres:postgres@127.0.0.1:54322/postgres", { max: 1, onnotice: () => {} });
const correo = `rls.mentor.${Date.now()}@iwl.test`;

let id: string;
let mentor: SupabaseClient;
let admin: SupabaseClient;
let equipo: SupabaseClient;
let direccionId: string;
let plantilla: string;
let contrafirmanteAntes: unknown;

/** Con la asignación puesta por debajo: la de quien ya estaba, que la base ya no deja crear */
const conAsignacionVieja = (papel: string) => sql.begin(async (tx) => {
  await tx`set local session_replication_role = replica`;
  await tx`insert into company_members (company_id, profile_id, member_role) values (${COMPANIAS.marea}, ${id}, ${papel}::company_member_role)`;
});
const firmar = (extra: Record<string, unknown> = {}) =>
  servicio.rpc("firmar_documento_mentor", {
    p_profile: id, p_tipo: "acuerdo", p_plantilla: plantilla, p_texto: "Texto completado de prueba",
    p_datos: { documento: "00000000T" }, p_nombre: "Mentora", p_apellidos: "De Prueba", p_ip: "10.0.0.1", p_ua: "vitest", ...extra,
  });
const contrafirmar = (documento: string, quien = direccionId) =>
  servicio.rpc("contrafirmar_documento_mentor", { p_documento: documento, p_profile: quien, p_ip: "10.0.0.2", p_ua: "vitest" });

beforeAll(async () => {
  const { data, error } = await servicio.auth.admin.createUser({ email: correo, email_confirm: true, password: "iwl-local-2026" });
  if (error) throw error;
  id = data.user.id;
  await servicio.from("profiles").update({ role: "mentor", full_name: "Mentora", last_name: "De Prueba" }).eq("id", id);
  [mentor, admin, equipo] = await Promise.all([entrarComo(correo), entrarComo(USUARIOS.admin), entrarComo(USUARIOS.equipoIwl)]);
  direccionId = (await servicio.from("profiles").select("id").eq("email", USUARIOS.admin).single()).data!.id;
  plantilla = (await servicio.from("mentor_plantillas").select("id").order("version", { ascending: false }).limit(1).single()).data!.id;
  contrafirmanteAntes = (await servicio.from("platform_settings").select("value").eq("key", "mentor_contrafirmante").single()).data!.value;
  await servicio.from("platform_settings")
    .update({ value: { profile_id: direccionId, nombre: "Quien firma", cargo: "Administradora" } })
    .eq("key", "mentor_contrafirmante");
});

afterAll(async () => {
  await servicio.from("platform_settings").update({ value: contrafirmanteAntes }).eq("key", "mentor_contrafirmante");
  // También el rastro de la contrafirma, que es de otra persona
  const { data: suyos } = await servicio.from("mentor_documentos").select("id").eq("profile_id", id);
  await servicio.from("activity_log").delete().eq("entity", "mentor_documentos").in("entity_id", (suyos ?? []).map((d) => d.id));
  await servicio.auth.admin.deleteUser(id);
  await sql.end();
});

describe("sin su Acuerdo", () => {
  it("no se le asigna ninguna compañía, ni la clave de servicio puede", async () => {
    for (const cliente of [admin, servicio]) {
      for (const papel of ["mentor_principal", "mentor_secundario", "responsable_iwl"]) {
        const { error } = await cliente.from("company_members").insert({ company_id: COMPANIAS.vega, profile_id: id, member_role: papel });
        expect(error?.message, papel).toContain("falta su Acuerdo de mentor");
      }
    }
    expect((await admin.rpc("cambiar_mentor_principal", { p_company: COMPANIAS.vega, p_mentor: id })).error?.message).toContain("Acuerdo de mentor");
  });

  it("ni cambiando la persona de una asignación que ya existe", async () => {
    const { error } = await servicio.from("company_members").update({ profile_id: id })
      .eq("company_id", COMPANIAS.marea).eq("member_role", "mentor_principal").select();
    expect(error?.message).toContain("Acuerdo de mentor");
  });

  it("no sale entre los que se pueden asignar", async () => {
    expect((await equipo.rpc("mentores_con_acuerdo")).data).not.toContain(id);
    expect((await mentor.rpc("mentores_con_acuerdo")).data).toEqual([]);
  });

  it("aunque conserve una asignación, no lee ni una fila de ninguna tabla con compañía", async () => {
    await conAsignacionVieja("mentor_principal");
    const tablas = await sql<{ t: string }[]>`
      select c.table_name t from information_schema.columns c
      join information_schema.tables x on x.table_schema = c.table_schema and x.table_name = c.table_name
      where c.table_schema = 'public' and c.column_name = 'company_id' order by 1`;
    expect(tablas.length).toBeGreaterThan(40);
    const leidas = await Promise.all(tablas.map(async ({ t }) => [t, (await mentor.from(t).select("*").limit(1)).data ?? []] as const));
    expect(leidas.filter(([, filas]) => filas.length).map(([t]) => t)).toEqual([]);
    for (const t of ["companies", "cohorts", "candidaturas", "candidatura_documentos"]) {
      expect((await mentor.from(t).select("id")).data ?? [], t).toEqual([]);
    }
    // De personas, solo la suya
    expect((await mentor.from("profiles").select("id")).data).toEqual([{ id }]);
    // Y ningún fichero
    const { data: ficheros } = await mentor.storage.from("data-room").list(COMPANIAS.marea);
    expect(ficheros ?? []).toEqual([]);
  });

  it("ni escribe: no toca un hito ni registra una sesión", async () => {
    const { data: h } = await servicio.from("milestones").select("id").eq("company_id", COMPANIAS.marea).limit(1).single();
    expect((await mentor.from("milestones").update({ title: "Tocado" }).eq("id", h!.id).select()).data ?? []).toEqual([]);
    expect((await mentor.rpc("reabrir_hito", { p_hito: h!.id, p_motivo: "Un motivo bastante largo" })).error).not.toBeNull();
    expect((await mentor.from("tasks").insert({ company_id: COMPANIAS.marea, title: "No" })).error).not.toBeNull();
  });

  it("con margen sigue entrando, y pasado el plazo no", async () => {
    const ve = async () => ((await mentor.from("companies").select("id")).data ?? []).length;
    await servicio.from("mentor_margenes").insert({ profile_id: id, hasta: null });
    expect(await ve()).toBe(1);
    await servicio.from("mentor_margenes").update({ hasta: new Date(Date.now() + 864e5).toISOString() }).eq("profile_id", id);
    expect(await ve()).toBe(1);
    await servicio.from("mentor_margenes").update({ hasta: new Date(Date.now() - 1000).toISOString() }).eq("profile_id", id);
    expect(await ve()).toBe(0);
    // El margen no se lo da él
    await mentor.from("mentor_margenes").update({ hasta: null }).eq("profile_id", id);
    expect(await ve()).toBe(0);
  });
});

describe("un acta redactada antes de la regla", () => {
  it("se cierra igual: la compañía nace sin ese mentor y queda dicho en su historia", async () => {
    await sql.begin(async (tx) => {
      const [c] = await tx`insert into candidaturas (cohort_id, nombre, contacto_nombre, contacto_email, estado_declarado)
        select id, 'Acta vieja de prueba', 'Alguien', 'acta.vieja@ejemplo.test', 'facturando' from cohorts limit 1 returning id`;
      await tx`set local session_replication_role = replica`;
      await tx`insert into comite_actas (candidatura_id, tipo, decision, estadio, resumen, mentor_principal_id, cerrada_at)
        values (${c.id}, 'preseleccion', 'preseleccionada', 'facturando', 'Resumen de prueba', ${id}, now())`;
      await tx`set local session_replication_role = origin`;
      const [r] = await tx`select app.crear_compania_en_entrada(${c.id}, ${direccionId}) compania`;
      expect(r.compania).not.toBeNull();
      expect(await tx`select 1 from company_members where company_id = ${r.compania} and profile_id = ${id}`).toHaveLength(0);
      expect(await tx`select 1 from candidatura_eventos where candidatura_id = ${c.id} and titulo = 'Falta asignarle su mentor principal'`).toHaveLength(1);
      throw new Error("deshacer");
    }).catch((e) => {
      if (e.message !== "deshacer") throw e;
    });
  });
});

describe("la semana de margen", () => {
  it("empieza al guardar un texto que se puede firmar, y avisa una vez a dirección", async () => {
    await sql.begin(async (tx) => {
      await tx`update mentor_margenes set hasta = null where profile_id = ${id}`;
      const poner = (texto: string) => tx`insert into mentor_plantillas (version, texto, hash) values (0, ${texto}, '')`;
      const estado = async () => (await tx`
        select (select hasta from mentor_margenes where profile_id = ${id}) hasta,
               (select count(*)::int from avisos where tipo = 'mentores_sin_acuerdo' and cerrado_at is null) avisos`)[0];
      // Con un hueco sin rellenar no se puede firmar: no corre
      await poner("# A\n\n[fecha]\n\n### ANEXO I · X");
      expect(await estado()).toEqual({ hasta: null, avisos: 0 });
      await poner("# A\n\n{{nombre_apellidos}}\n\n### ANEXO I · X");
      const e = await estado();
      expect(e.avisos).toBe(1);
      expect((e.hasta.getTime() - Date.now()) / 864e5).toBeGreaterThan(6.9);
      throw new Error("deshacer");
    }).catch((e) => {
      // Una versión no se borra: la prueba la deshace entera
      if (e.message !== "deshacer") throw e;
    });
  });
});

describe("las firmas", () => {
  let documento: string;

  it("no se firma con la sesión, ni se escribe a mano", async () => {
    for (const cliente of [mentor, admin]) {
      expect((await cliente.rpc("firmar_documento_mentor", {
        p_profile: id, p_tipo: "acuerdo", p_plantilla: plantilla, p_texto: "x", p_datos: { documento: "1" },
        p_nombre: "a", p_apellidos: "b", p_ip: "", p_ua: "",
      })).error).not.toBeNull();
      expect((await cliente.from("mentor_documentos").insert({ profile_id: id, tipo: "acuerdo", numero: 1 })).error).not.toBeNull();
    }
  });

  it("firma el mentor: hash de la base, aviso a dirección, y sigue sin ver nada", async () => {
    expect((await firmar({ p_texto: "Falta {{documento}}" })).error?.message).toContain("falta algún dato");
    expect((await firmar({ p_tipo: "anexo_i" })).error?.message).toContain("Primero va el Acuerdo");
    const { data: primero, error } = await firmar();
    expect(error).toBeNull();
    const [d] = await sql`select texto_hash, encode(sha256(convert_to(texto, 'UTF8')), 'hex') propio from mentor_documentos where id = ${primero}`;
    expect(d.texto_hash).toBe(d.propio);
    expect((await mentor.from("companies").select("id")).data).toEqual([]);

    // Corrige y firma otra vez: el primero se retira, con su aviso
    documento = (await firmar({ p_texto: "Texto corregido" })).data as string;
    const { data: avisos } = await admin.from("avisos").select("mentor_documento_id, cerrado_at").eq("tipo", "mentor_por_contrafirmar").eq("profile_id", id);
    expect(avisos!.find((a) => a.mentor_documento_id === primero)!.cerrado_at).not.toBeNull();
    expect(avisos!.find((a) => a.mentor_documento_id === documento)!.cerrado_at).toBeNull();
    expect((await contrafirmar(primero as string)).error?.message).toContain("firmó otro");
  });

  it("lo leen él y dirección, y nadie más", async () => {
    expect((await mentor.from("mentor_documentos").select("id")).data).toHaveLength(2);
    expect((await admin.from("mentor_documentos").select("id").eq("profile_id", id)).data).toHaveLength(2);
    const otro = await entrarComo(USUARIOS.mentorProducto);
    for (const cliente of [equipo, otro]) {
      expect((await cliente.from("mentor_documentos").select("id").eq("profile_id", id)).data).toEqual([]);
    }
  });

  it("contrafirma solo quien está elegido, y entonces se abre la puerta", async () => {
    const otraDireccion = (await servicio.from("profiles").select("id").eq("role", "admin_iwl").neq("id", direccionId).limit(1).maybeSingle()).data?.id;
    for (const quien of [id, otraDireccion].filter(Boolean)) {
      expect((await contrafirmar(documento, quien)).error?.message).toContain("quien firma por IWL");
    }
    expect((await contrafirmar(documento)).error).toBeNull();
    expect((await mentor.from("companies").select("id")).data).toEqual([{ id: COMPANIAS.marea }]);
    expect((await equipo.rpc("mentores_con_acuerdo")).data).toContain(id);
    const { data: abiertos } = await admin.from("avisos").select("id").eq("tipo", "mentor_por_contrafirmar").eq("profile_id", id).is("cerrado_at", null);
    expect(abiertos).toEqual([]);
    const { error } = await admin.from("company_members").insert({ company_id: COMPANIAS.vega, profile_id: id, member_role: "mentor_secundario" });
    expect(error).toBeNull();
    expect((await contrafirmar(documento)).error?.message).toContain("ya está contrafirmado");
  });

  it("lo firmado no se edita ni se borra, tampoco con la clave de servicio", async () => {
    expect((await servicio.from("mentor_documentos").update({ texto: "Otro" }).eq("id", documento)).error?.message).toContain("no se edita");
    expect((await servicio.from("mentor_documentos").update({ contrafirmante_nombre: "Otra" }).eq("id", documento)).error?.message).toContain("ya está cerrado");
    expect((await servicio.from("mentor_documentos").delete().eq("id", documento)).error?.message).toContain("no se borra");
    expect((await servicio.from("mentor_plantillas").update({ texto: "x" }).eq("id", plantilla)).error?.message).toContain("no se edita");
  });

  it("un Anexo I nuevo no corta nada mientras espera a IWL, y la cuenta ya no se borra", async () => {
    const { data: anexo, error } = await firmar({ p_tipo: "anexo_i", p_texto: "Anexo nuevo" });
    expect(error).toBeNull();
    expect((await mentor.from("companies").select("id")).data).toHaveLength(2);
    expect((await contrafirmar(anexo as string)).error).toBeNull();
    expect((await firmar()).error?.message).toContain("ya está firmado por las dos partes");
    expect((await admin.rpc("persona_tiene_actividad", { target_profile: id })).data).toBe(true);
  });
});

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { COMPANIAS, USUARIOS, clienteAnonimo, clienteServicio, entrarComo } from "./clientes";

/**
 * Quién abre lo que adjunta una candidata (REVISION, 23 dic).
 *
 * Dirección y equipo IWL, todo. La mentora de la compañía que nació de la
 * candidatura, todo lo que adjuntó ella —prueba, deck, business plan y
 * otros— desde la preselección (REVISION, 24 dic, punto 2), pero no lo
 * que genera la plataforma, como el NDA. Las fundadoras, lo suyo. Nadie más: ni el revisor de Niage ni
 * un lector externo, que hasta hoy leían la carpeta entera porque leían la
 * compañía. Y lo que abren IWL o la mentora queda en «Qué ha pasado».
 *
 * Se monta una candidatura propia colgada de Marea, con tres ficheros: la
 * prueba y un adjunto suyo, cada uno con su tipo, y un NDA, sin él. Se borra entera al acabar.
 */

const PASSWORD = "iwl-local-2026";
const LECTOR = "lector-adjuntos@iwl.test";

const servicio = clienteServicio();
let candidatura = "";
let lectorId = "";
const docs = { prueba: "", nda: "", otro: "" };
const rutas = { prueba: "", nda: "", otro: "" };

beforeAll(async () => {
  const { data: c, error } = await servicio
    .from("candidaturas")
    .insert({
      cohort_id: "00000000-0000-0000-0003-000000000001",
      nombre: "Adjuntos de prueba",
      contacto_nombre: "Ana",
      contacto_email: "ana-adjuntos@ejemplo.test",
      estado: "preseleccionada",
      company_id: COMPANIAS.marea,
    })
    .select("id")
    .single();
  if (error) throw error;
  candidatura = c.id;

  for (const k of ["prueba", "nda", "otro"] as const) {
    rutas[k] = `${candidatura}/${k}/${k}.pdf`;
    const { error: e } = await servicio.storage
      .from("candidaturas")
      .upload(rutas[k], new Blob(["%PDF-1.4 prueba"], { type: "application/pdf" }));
    if (e) throw e;
    const { data: d, error: e2 } = await servicio
      .from("candidatura_documentos")
      .insert({
        candidatura_id: candidatura,
        nombre: `${k}.pdf`,
        storage_path: rutas[k],
        mime: "application/pdf",
        bytes: 15,
        // Lo que adjuntó ella lleva tipo; lo que genera la plataforma, no
        tipo: k === "nda" ? null : k,
      })
      .select("id")
      .single();
    if (e2) throw e2;
    docs[k] = d.id;
  }
  const { error: e3 } = await servicio.from("candidaturas").update({ prueba_documento_id: docs.prueba }).eq("id", candidatura);
  if (e3) throw e3;

  // Un lector externo de Marea, vinculado como lo hace la plataforma: con el papel «fundadora» en la compañía
  const { data: u, error: e4 } = await servicio.auth.admin.createUser({
    email: LECTOR,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: "Lector de prueba", role: "lector_externo" },
  });
  if (e4) throw e4;
  lectorId = u.user.id;
  await servicio.from("profiles").update({ role: "lector_externo" }).eq("id", lectorId);
  const { error: e5 } = await servicio
    .from("company_members")
    .insert({ company_id: COMPANIAS.marea, profile_id: lectorId, member_role: "fundadora" });
  if (e5) throw e5;
});

afterAll(async () => {
  // Lo creado se borra: la candidatura con sus filas, los ficheros y la cuenta
  if (candidatura) {
    await servicio.storage.from("candidaturas").remove(Object.values(rutas).filter(Boolean));
    await servicio.from("candidaturas").delete().eq("id", candidatura);
  }
  if (lectorId) await servicio.auth.admin.deleteUser(lectorId);
});

async function abre(cliente: SupabaseClient, doc: string) {
  const { data, error } = await cliente.rpc("abrir_documento_candidatura", { p_documento: doc }).maybeSingle();
  return { ok: !error && Boolean(data), codigo: error?.code };
}

async function firma(cliente: SupabaseClient, ruta: string) {
  const { data } = await cliente.storage.from("candidaturas").createSignedUrl(ruta, 60);
  return Boolean(data?.signedUrl);
}

async function filas(cliente: SupabaseClient) {
  const { data } = await cliente.from("candidatura_documentos").select("id").eq("candidatura_id", candidatura);
  return (data ?? []).map((d) => d.id).sort();
}

async function eventos() {
  const { data } = await servicio
    .from("candidatura_eventos")
    .select("titulo, created_by")
    .eq("candidatura_id", candidatura)
    .eq("tipo", "documento");
  return data ?? [];
}

describe("abrir lo que adjunta una candidata", () => {
  it("el equipo IWL abre todo, y queda constancia de quién abrió qué", async () => {
    const equipo = await entrarComo(USUARIOS.equipoIwl);
    for (const k of ["prueba", "nda", "otro"] as const) {
      expect(await abre(equipo, docs[k])).toMatchObject({ ok: true });
      expect(await firma(equipo, rutas[k])).toBe(true);
    }
    const ev = await eventos();
    expect(ev.filter((e) => e.titulo?.includes("abrió «prueba.pdf»"))).toHaveLength(1);
    expect(ev.filter((e) => e.titulo?.includes("abrió «nda.pdf»"))).toHaveLength(1);
  });

  it("la mentora de la compañía abre lo que adjuntó ella, no el NDA, y queda apuntado", async () => {
    const mentora = await entrarComo(USUARIOS.mentorProducto);
    const antes = (await eventos()).length;

    for (const k of ["prueba", "otro"] as const) {
      expect(await abre(mentora, docs[k]), k).toMatchObject({ ok: true });
      expect(await firma(mentora, rutas[k]), k).toBe(true);
    }
    expect(await eventos()).toHaveLength(antes + 2);

    expect(await abre(mentora, docs.nda)).toMatchObject({ ok: false, codigo: "42501" });
    expect(await firma(mentora, rutas.nda)).toBe(false);
    expect(await filas(mentora)).toEqual([docs.prueba, docs.otro].sort());
  });

  it("su ficha de entrada enumera lo que adjuntó ella, y no el NDA", async () => {
    const mentora = await entrarComo(USUARIOS.mentorProducto);
    const { data, error } = await mentora.rpc("ficha_entrada", { p_company: COMPANIAS.marea });
    expect(error).toBeNull();
    const ficha = data as { prueba_id: string; adjuntos: Array<{ id: string; tipo: string }> };
    expect(ficha.prueba_id).toBe(docs.prueba);
    // La prueba va en su sitio y no se repite
    expect(ficha.adjuntos.map((a) => [a.id, a.tipo])).toEqual([[docs.otro, "otro"]]);
  });

  it("la mentora abre la demo que mandó como prueba, y ningún otro enlace", async () => {
    const poner = async (titulo: string) =>
      (await servicio
        .from("candidatura_enlaces")
        .insert({ candidatura_id: candidatura, titulo, url: `https://${titulo}.ejemplo.test/v` })
        .select("id")
        .single()).data!.id as string;
    const demo = await poner("demo");
    const otro = await poner("otro");
    await servicio.from("candidaturas").update({ prueba_enlace_id: demo }).eq("id", candidatura);

    const mentora = await entrarComo(USUARIOS.mentorProducto);
    const { data: ficha } = await mentora.rpc("ficha_entrada", { p_company: COMPANIAS.marea });
    // De dónde es, no la dirección: abrirla queda apuntado
    expect((ficha as { demo: unknown }).demo).toEqual({ id: demo, dominio: "demo.ejemplo.test" });
    const antes = (await eventos()).length;
    expect((await mentora.rpc("abrir_enlace_candidatura", { p_enlace: demo }).single()).data).toMatchObject({
      url: "https://demo.ejemplo.test/v",
    });
    expect(await eventos()).toHaveLength(antes + 1);
    expect((await mentora.rpc("abrir_enlace_candidatura", { p_enlace: otro })).error?.code).toBe("42501");
    for (const quien of [USUARIOS.revisorMareaRaiz, LECTOR]) {
      const cliente = await entrarComo(quien);
      expect((await cliente.rpc("abrir_enlace_candidatura", { p_enlace: demo })).error?.code, quien).toBe("42501");
    }
    expect((await clienteAnonimo().rpc("abrir_enlace_candidatura", { p_enlace: demo })).error).not.toBeNull();
  });

  it("el revisor de Niage y el lector externo no abren nada, aunque lean la compañía", async () => {
    for (const quien of [USUARIOS.revisorMareaRaiz, LECTOR]) {
      const cliente = await entrarComo(quien);
      // Leen la compañía: si no, la prueba no probaría nada
      const { data: marea } = await cliente.from("companies").select("id").eq("id", COMPANIAS.marea);
      expect(marea, quien).toHaveLength(1);
      for (const k of ["prueba", "nda", "otro"] as const) {
        expect(await abre(cliente, docs[k]), `${quien} · ${k}`).toMatchObject({ ok: false });
        expect(await firma(cliente, rutas[k]), `${quien} · ${k}`).toBe(false);
      }
      expect(await filas(cliente), quien).toEqual([]);
    }
  });

  it("la fundadora abre lo suyo, sin que se apunte", async () => {
    const fundadora = await entrarComo(USUARIOS.fundadoraMarea);
    const antes = (await eventos()).length;
    for (const k of ["prueba", "nda", "otro"] as const) {
      expect(await abre(fundadora, docs[k])).toMatchObject({ ok: true });
      expect(await firma(fundadora, rutas[k])).toBe(true);
    }
    expect(await eventos()).toHaveLength(antes);
  });

  it("la fundadora de otra compañía no abre nada, ni sin sesión", async () => {
    const otra = await entrarComo(USUARIOS.fundadoraVega);
    expect(await abre(otra, docs.prueba)).toMatchObject({ ok: false });
    expect(await firma(otra, rutas.prueba)).toBe(false);
    expect(await abre(clienteAnonimo(), docs.prueba)).toMatchObject({ ok: false });
  });
});

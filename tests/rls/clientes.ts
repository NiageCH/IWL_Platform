import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Utilidades para los tests de Row Level Security.
 *
 * Cada test entra como una persona concreta de los datos semilla y comprueba
 * qué ve y qué puede escribir. No se usa la clave de servicio salvo para
 * preparar datos: con ella RLS no se aplica y el test no probaría nada.
 */

const URL = process.env.SUPABASE_URL ?? "http://127.0.0.1:54321";
const ANON_KEY = process.env.SUPABASE_ANON_KEY ?? "";
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

/** Contraseña de los usuarios de desarrollo, fijada en la semilla */
const PASSWORD = "iwl-local-2026";

export const USUARIOS = {
  admin: "admin@iwl.test",
  equipoIwl: "programa@iwl.test",
  revisorMareaRaiz: "revisor@niage.test",
  revisorVega: "revisor2@niage.test",
  fundadoraMarea: "fundadora@marea.test",
  ctoMarea: "cto@marea.test",
  fundadoraVega: "fundadora@vega.test",
  fundadoraRaiz: "fundadora@raiz.test",
  /*
   * Los dos mentores están cruzados a propósito: producto coordina Marea y
   * apoya en Raíz; comercial al revés. Es la situación que hay que probar,
   * porque el papel va en la asignación y no en la persona.
   */
  mentorProducto: "mentor@iwl.test",
  mentorComercial: "mentor2@iwl.test",
} as const;

export const COMPANIAS = {
  marea: "00000000-0000-0000-0004-000000000001",
  vega: "00000000-0000-0000-0004-000000000002",
  raiz: "00000000-0000-0000-0004-000000000003",
} as const;

/** Cliente autenticado como la persona indicada */
export async function entrarComo(email: string): Promise<SupabaseClient> {
  const cliente = createClient(URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error } = await cliente.auth.signInWithPassword({
    email,
    password: PASSWORD,
  });

  if (error) {
    throw new Error(`No se ha podido entrar como ${email}: ${error.message}`);
  }

  return cliente;
}

/** Cliente sin sesión: representa a alguien que no ha entrado */
export function clienteAnonimo(): SupabaseClient {
  return createClient(URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Cliente con clave de servicio. Salta RLS. Solo para preparar datos o para
 * comprobar, desde fuera, que una escritura que debía fallar no ha ocurrido.
 */
export function clienteServicio(): SupabaseClient {
  return createClient(URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * El comité de selección de una preseleccionada, convocado y firmado por
 * dirección: el paso que da «entra» (o «no entra») y sin el que no se le
 * propone el Acuerdo. Para preparar datos, con la clave de servicio: las
 * pruebas de quién puede convocarlo están en `compania-entrada.test.ts`.
 *
 * Lleva siempre el motivo de la advertencia: sin sesión la base no pide
 * dirección, pero si falta algo sigue pidiendo el porqué. Con todo
 * completo, la base lo quita.
 */
export async function comiteDeSeleccion(
  candidaturaId: string,
  { decision = "entra", motivo }: { decision?: "entra" | "no_entra"; motivo?: string } = {},
): Promise<string> {
  const servicio = clienteServicio();
  const { data: admin } = await servicio.from("profiles").select("id").eq("email", USUARIOS.admin).single();
  const { data, error } = await servicio
    .from("comite_actas")
    .insert({
      candidatura_id: candidaturaId,
      tipo: "seleccion",
      decision,
      resumen: "Comité de selección de prueba",
      motivo: motivo ?? (decision === "no_entra" ? "No encaja en la cohorte" : null),
      advertencia_motivo: "Prueba: se convoca con lo que haya.",
    })
    .select("id")
    .single();
  if (error) throw new Error(`comiteDeSeleccion: ${error.message}`);
  const { error: miembro } = await servicio.from("comite_firmas").insert({ acta_id: data!.id, profile_id: admin!.id });
  if (miembro) throw new Error(`comiteDeSeleccion: ${miembro.message}`);
  const { error: firma } = await servicio.rpc("firmar_acta", {
    p_acta: data!.id,
    p_profile: admin!.id,
    p_ip: "127.0.0.1",
    p_ua: "prueba",
  });
  if (firma) throw new Error(`comiteDeSeleccion: ${firma.message}`);
  return data!.id as string;
}

/**
 * Una candidatura preseleccionada con su compañía, por el camino de hoy: el
 * NDA aceptado con la casilla y el acta de preselección firmada, que es la
 * que crea la compañía. Para preparar datos, con la clave de servicio.
 */
export async function preseleccionar(candidaturaId: string): Promise<string> {
  const servicio = clienteServicio();
  const falla = (e: { message: string } | null) => {
    if (e) throw new Error(`preseleccionar: ${e.message}`);
  };
  const { data: admin } = await servicio.from("profiles").select("id").eq("email", USUARIOS.admin).single();
  const { data: c } = await servicio
    .from("candidaturas")
    .select("contacto_nombre, contacto_email, estado_verificado, estado_declarado")
    .eq("id", candidaturaId)
    .single();
  falla(
    (
      await servicio.from("nda_firmas").upsert(
        {
          candidatura_id: candidaturaId,
          modo: "casilla",
          firmante_nombre: c!.contacto_nombre,
          firmante_correo: c!.contacto_email,
          firmado_at: new Date().toISOString(),
        },
        { onConflict: "candidatura_id", ignoreDuplicates: true },
      )
    ).error,
  );
  const { data: acta, error } = await servicio
    .from("comite_actas")
    .insert({
      candidatura_id: candidaturaId,
      decision: "preseleccionada",
      resumen: "Comité de preselección de prueba",
      estadio: c!.estado_verificado ?? c!.estado_declarado ?? "idea",
    })
    .select("id")
    .single();
  falla(error);
  falla((await servicio.from("comite_firmas").insert({ acta_id: acta!.id, profile_id: admin!.id })).error);
  falla(
    (await servicio.rpc("firmar_acta", { p_acta: acta!.id, p_profile: admin!.id, p_ip: "127.0.0.1", p_ua: "prueba" })).error,
  );
  const { data: con } = await servicio.from("candidaturas").select("company_id").eq("id", candidaturaId).single();
  if (!con?.company_id) throw new Error("preseleccionar: no ha nacido la compañía.");
  return con.company_id as string;
}

export function claveConfigurada(): boolean {
  return ANON_KEY.length > 0 && SERVICE_KEY.length > 0;
}

/**
 * Registrar una sesión con unas horas, como lo hace la pantalla: por
 * `registrar_sesion`, que es el único camino. Devuelve el id o el error.
 */
export async function registrarSesion(
  cliente: SupabaseClient,
  s: {
    company: string;
    fecha: string;
    profile: string;
    horas: number;
    perfil?: string;
    titulo?: string;
    /** El acta de una sesión solo la levanta el mentor (REVISION, 22 nov); un trabajo, quien acompaña */
    tipo?: "sesion" | "trabajo";
  },
): Promise<{ id: string | null; error: { message: string } | null }> {
  const servicio = clienteServicio();
  const { data: materia } = await servicio.from("contribution_subjects").select("id").limit(1).single();
  const { data, error } = await cliente.rpc("registrar_sesion", {
    p: {
      company_id: s.company,
      kind: s.tipo ?? "sesion",
      held_on: s.fecha,
      duration_minutes: 60,
      modality: "videollamada",
      title: s.titulo ?? "Sesión de prueba",
      subject_id: materia!.id,
      worked: "Lo que se trabajó en la sesión de prueba.",
      // Un trabajo fuera de sesión va con su entregable
      ...(s.tipo === "trabajo" ? { deliverable_url: "https://ejemplo.test/entregable" } : {}),
      horas: [{ profile_id: s.profile, profile_code: s.perfil ?? "senior", hours: s.horas }],
    },
  });
  return { id: (data as string | null) ?? null, error };
}

/**
 * Quitar las sesiones que creó una prueba, con sus horas, su historia y
 * sus avisos.
 *
 * Una sesión no se borra —se anula con motivo— y eso vale también con la
 * clave de servicio. Para dejar la base como estaba, la prueba la quita
 * por debajo de los disparadores, y así se ve.
 */
export async function quitarSesiones(ids: Array<string | null | undefined>): Promise<void> {
  const limpios = ids.filter((i): i is string => Boolean(i));
  if (!limpios.length) return;
  const { default: postgres } = await import("postgres");
  const sql = postgres(process.env.SUPABASE_DB_URL || "postgresql://postgres:postgres@127.0.0.1:54322/postgres", {
    max: 1,
    onnotice: () => {},
  });
  try {
    await sql.begin(async (tx) => {
      await tx`set local session_replication_role = replica`;
      await tx`delete from avisos where work_session_id = any(${limpios}::uuid[])`;
      await tx`delete from session_events where session_id = any(${limpios}::uuid[])`;
      await tx`delete from session_agreements where session_id = any(${limpios}::uuid[])`;
      await tx`delete from contribution_hours where work_session_id = any(${limpios}::uuid[])`;
      await tx`delete from work_sessions where id = any(${limpios}::uuid[])`;
    });
  } finally {
    await sql.end();
  }
}

/**
 * Una hoja de ruta mínima: sin ella no se propone el Acuerdo (REVISION, 26
 * dic). La de verdad, con sus tramos e hitos, se prueba en ruta.test.ts.
 * Se va con la compañía.
 */
export async function ponerHoja(company: string): Promise<void> {
  const { error } = await clienteServicio()
    .from("roadmap_stages")
    .insert({ company_id: company, name: "Tramo de prueba", objective: "Probar", order_index: 9 });
  if (error) throw new Error(error.message);
}

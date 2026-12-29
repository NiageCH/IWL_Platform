import { nombreCompleto, nombrePersona } from "@/lib/etiquetas";
import type { DatosAviso } from "@/lib/avisos";
import type { EstadoEnvio } from "@/lib/acceso";
import { describirSituacion, type DatosSocietarios } from "@/lib/societario";
import { cache } from "react";
import { revisionDe, type Estadio } from "@/lib/estadios";
import { clienteServidor } from "@/lib/supabase/servidor";
import { contarEntradaParaDireccion } from "@/lib/datos/entrada";
import { leerRevisionesComite, leerSinActa } from "@/lib/datos/comite";
import type { TipoActa } from "@/lib/comite";
import { conCompania } from "@/lib/embudo";
import {
  UMBRALES_POR_DEFECTO,
  estaDetenido,
  pasoEnCurso,
  pasosDeOnboarding,
  type DatosOnboarding,
  type Paso,
  type Umbrales,
} from "@/lib/onboarding";

/**
 * Lectura del alta de cada persona: las fechas que hacen falta para la
 * línea de pasos de `lib/onboarding.ts`.
 *
 * Todo con el cliente de sesión: lo ve quien RLS deje. Los perfiles, las
 * candidaturas y las firmas del NDA son de IWL; los avisos, de dirección.
 */

type Cliente = Awaited<ReturnType<typeof clienteServidor>>;

export const leerUmbrales = cache(async (): Promise<Umbrales> => {
  const supabase = await clienteServidor();
  const { data } = await supabase
    .from("platform_settings")
    .select("value")
    .eq("key", "onboarding_umbrales")
    .maybeSingle();
  const v = (data?.value ?? {}) as Partial<Umbrales>;
  return {
    atencion_dias: Number(v.atencion_dias ?? UMBRALES_POR_DEFECTO.atencion_dias),
    vencido_dias: Number(v.vencido_dias ?? UMBRALES_POR_DEFECTO.vencido_dias),
  };
});

interface Perfil {
  id: string;
  full_name: string | null;
  last_name: string | null;
  email: string | null;
  created_at: string;
  primer_acceso_at: string | null;
  contrasena_cambiada_at: string | null;
}

const COLUMNAS_PERFIL = "id, full_name, last_name, email, created_at, primer_acceso_at, contrasena_cambiada_at";

/** Lo que hace falta de varias candidaturas a la vez, en cuatro consultas */
async function datosDeCandidaturas(supabase: Cliente, ids: string[]) {
  if (!ids.length) return new Map<string, NonNullable<DatosOnboarding["candidatura"]>>();

  const [{ data: firmas }, { data: entregas }, { data: documentos }, { data: eventos }, { data: estadios }, { data: actas }, { data: accesos }] =
    await Promise.all([
      supabase.from("nda_firmas").select("candidatura_id, firmado_at").in("candidatura_id", ids),
      supabase.from("candidatura_entregas").select("candidatura_id, obligatoria, documentos").in("candidatura_id", ids),
      supabase.from("candidatura_documentos").select("candidatura_id, created_at").in("candidatura_id", ids),
      supabase
        .from("candidatura_eventos")
        .select("candidatura_id, tipo, hasta, ocurrido_on")
        .in("candidatura_id", ids),
      // El estadio dice si su revisión de entrada es diagnóstico o due diligence
      supabase.from("candidaturas").select("id, estado, estado_verificado, estado_declarado").in("id", ids),
      supabase
        .from("comite_actas")
        .select("candidatura_id, decision, cerrada_at, comite_firmas(firmado_at, profiles(full_name, last_name, email))")
        .in("candidatura_id", ids)
        .eq("tipo", "preseleccion")
        .order("created_at", { ascending: false }),
      supabase
        .from("correos")
        .select("candidatura_id, estado, error, created_at, enviado_at, destinatario")
        .in("candidatura_id", ids)
        .eq("evento", "acceso_dado")
        .order("created_at", { ascending: false }),
    ]);

  const salida = new Map<string, NonNullable<DatosOnboarding["candidatura"]>>();
  for (const id of ids) {
    const firma = firmas?.find((f) => f.candidatura_id === id);
    const obligatorias = (entregas ?? []).filter((e) => e.candidatura_id === id && e.obligatoria);
    const ultima = (documentos ?? [])
      .filter((d) => d.candidatura_id === id)
      .map((d) => d.created_at)
      .sort()
      .at(-1) ?? null;

    /*
     * El comité que cuenta aquí, si no hay acta: el anotado desde que aceptó
     * el NDA, o el paso a «Propuesta de Acuerdo», que no se da sin él.
     */
    const desde = firma?.firmado_at?.slice(0, 10) ?? null;
    const propios = (eventos ?? []).filter((e) => e.candidatura_id === id);
    const comite =
      propios
        .filter((e) => e.tipo === "comite" && (!desde || e.ocurrido_on >= desde))
        .map((e) => e.ocurrido_on)
        .sort()
        .at(-1) ??
      propios
        .filter((e) => e.tipo === "cambio_estado" && e.hasta === "acuerdo")
        .map((e) => e.ocurrido_on)
        .sort()
        .at(-1) ??
      null;

    const suyas = (actas ?? []).filter((a) => a.candidatura_id === id);
    const decidida = suyas.find((a) => a.cerrada_at && a.decision === "preseleccionada");
    const abierta = suyas.find((a) => !a.cerrada_at);
    const acceso = (accesos ?? []).find((a) => a.candidatura_id === id);
    const estado = (estadios ?? []).find((e) => e.id === id)?.estado;

    salida.set(id, {
      descartada: false,
      preseleccion: {
        acta: decidida ? "cerrada" : abierta ? "por_firmar" : "sin_acta",
        faltan: decidida
          ? []
          : ((abierta?.comite_firmas ?? []) as unknown as { firmado_at: string | null; profiles: Parameters<typeof nombrePersona>[0] | null }[])
              .filter((f) => !f.firmado_at)
              .map((f) => (f.profiles ? nombrePersona(f.profiles) : "alguien del comité")),
        cerradaAt: decidida?.cerrada_at ?? null,
        toca: estado === "reunion" || estado === "comite",
        pasada: Boolean(estado && conCompania(estado)),
        candidaturaId: id,
      },
      acceso: acceso
        ? {
            estado: acceso.estado as EstadoEnvio,
            cuando: acceso.enviado_at ?? acceso.created_at,
            correo: acceso.destinatario,
            error: acceso.error,
          }
        : null,
      ndaElla: firma?.firmado_at ?? null,
      revision: revisionDe(
        ((estadios ?? []).find((e) => e.id === id)?.estado_verificado ??
          (estadios ?? []).find((e) => e.id === id)?.estado_declarado ??
          null) as Estadio | null,
      ),
      entregas: obligatorias.length
        ? {
            cumplidas: obligatorias.filter((e) => (e.documentos ?? 0) > 0).length,
            total: obligatorias.length,
            ultima,
          }
        : null,
      comite,
      acuerdo: null,
    });
  }
  return salida;
}

function datosDePerfil(p: Perfil | null | undefined) {
  return {
    cuentaCreada: p?.created_at ?? null,
    primerAcceso: p?.primer_acceso_at ?? null,
    contrasenaCambiada: p?.contrasena_cambiada_at ?? null,
  };
}

export interface AltaDe {
  persona: { id: string; nombre: string; correo: string | null } | null;
  pasos: Paso[];
}

/** La línea de una candidatura: la de su candidata */
export async function leerAltaCandidatura(id: string): Promise<AltaDe> {
  const supabase = await clienteServidor();
  const umbrales = await leerUmbrales();

  const { data: c } = await supabase
    .from("candidaturas")
    .select("id, estado, profile_id, acuerdo_firmado_on, contacto_nombre, contacto_apellidos, contacto_email")
    .eq("id", id)
    .maybeSingle();
  if (!c) return { persona: null, pasos: [] };

  const { data: perfil } = c.profile_id
    ? await supabase.from("profiles").select(COLUMNAS_PERFIL).eq("id", c.profile_id).maybeSingle()
    : { data: null };

  const extra = (await datosDeCandidaturas(supabase, [c.id])).get(c.id)!;
  const pasos = pasosDeOnboarding(
    {
      ...datosDePerfil(perfil as Perfil | null),
      candidatura: {
        ...extra,
        descartada: c.estado === "descartada",
        acuerdo: c.estado === "firmada" ? (c.acuerdo_firmado_on ?? null) : null,
      },
    },
    umbrales,
  );

  return {
    persona: {
      id: c.profile_id ?? "",
      nombre: perfil
        ? nombrePersona(perfil as Perfil)
        : nombreCompleto(c.contacto_nombre, c.contacto_apellidos) || c.contacto_email,
      correo: (perfil as Perfil | null)?.email ?? c.contacto_email,
    },
    pasos,
  };
}

/**
 * La línea de una compañía.
 *
 * Si vino del embudo, la de su candidatura. Si se dio de alta directamente,
 * una por cada persona del equipo fundador, hasta la contraseña: ahí no
 * hay NDA ni due diligence de selección.
 */
export async function leerAltaCompania(companyId: string): Promise<AltaDe[]> {
  const supabase = await clienteServidor();

  const { data: cand } = await supabase
    .from("candidaturas")
    .select("id")
    .eq("company_id", companyId)
    .maybeSingle();
  if (cand) return [await leerAltaCandidatura(cand.id)];

  const umbrales = await leerUmbrales();
  const { data: miembros } = await supabase
    .from("company_members")
    .select(`profiles(${COLUMNAS_PERFIL})`)
    .eq("company_id", companyId)
    .eq("member_role", "fundadora");

  return (miembros ?? [])
    .map((m) => m.profiles as unknown as Perfil | null)
    .filter((p): p is Perfil => Boolean(p))
    .map((p) => ({
      persona: { id: p.id, nombre: nombrePersona(p), correo: p.email },
      pasos: pasosDeOnboarding({ ...datosDePerfil(p), candidatura: null }, umbrales),
    }));
}

export interface AltaEnCurso {
  /** A dónde lleva pulsarla: la candidatura o la compañía */
  href: string;
  donde: string;
  persona: string;
  correo: string | null;
  paso: Paso;
  detenido: boolean;
}

/**
 * Todas las altas con un paso abierto, para el inicio de dirección.
 *
 * Candidaturas vivas con cuenta, y compañías dadas de alta directamente
 * cuyo equipo fundador no ha terminado de entrar.
 */
export const leerAltasEnCurso = cache(async (): Promise<AltaEnCurso[]> => {
  const supabase = await clienteServidor();
  const umbrales = await leerUmbrales();
  const salida: AltaEnCurso[] = [];

  const { data: candidaturas } = await supabase
    .from("candidaturas")
    .select("id, nombre, estado, profile_id, contacto_nombre, contacto_apellidos, contacto_email, is_demo")
    .not("profile_id", "is", null)
    .not("estado", "in", "(firmada,descartada)")
    .eq("is_demo", false);

  const conCuenta = candidaturas ?? [];
  const idsPerfil = conCuenta.map((c) => c.profile_id!).filter(Boolean);
  const { data: perfiles } = idsPerfil.length
    ? await supabase.from("profiles").select(COLUMNAS_PERFIL).in("id", idsPerfil)
    : { data: [] };
  const extras = await datosDeCandidaturas(supabase, conCuenta.map((c) => c.id));

  for (const c of conCuenta) {
    const perfil = (perfiles as Perfil[] | null)?.find((p) => p.id === c.profile_id);
    const pasos = pasosDeOnboarding(
      { ...datosDePerfil(perfil), candidatura: { ...extras.get(c.id)!, descartada: false, acuerdo: null } },
      umbrales,
    );
    const paso = pasoEnCurso(pasos);
    if (!paso) continue;
    salida.push({
      href: `/embudo/${c.id}`,
      donde: c.nombre,
      persona: perfil ? nombrePersona(perfil) : nombreCompleto(c.contacto_nombre, c.contacto_apellidos),
      correo: perfil?.email ?? c.contacto_email,
      paso,
      detenido: estaDetenido(pasos),
    });
  }

  // Compañías sin candidatura: su equipo fundador, mientras no haya terminado de entrar
  const { data: fundadoras } = await supabase
    .from("company_members")
    .select(`companies!inner(slug, name, is_demo, archived_at), profiles!inner(${COLUMNAS_PERFIL})`)
    .eq("member_role", "fundadora")
    .is("profiles.contrasena_cambiada_at", null);

  for (const f of fundadoras ?? []) {
    const compania = f.companies as unknown as { slug: string; name: string; is_demo: boolean; archived_at: string | null };
    const perfil = f.profiles as unknown as Perfil;
    if (compania.is_demo || compania.archived_at) continue;
    const pasos = pasosDeOnboarding({ ...datosDePerfil(perfil), candidatura: null }, umbrales);
    const paso = pasoEnCurso(pasos);
    if (!paso) continue;
    salida.push({
      href: `/cartera/${compania.slug}`,
      donde: compania.name,
      persona: nombrePersona(perfil),
      correo: perfil.email,
      paso,
      detenido: estaDetenido(pasos),
    });
  }

  return salida.sort((a, b) => (b.paso.dias ?? 0) - (a.paso.dias ?? 0));
});

/** Un aviso tal como lo dice `lib/avisos.ts` */
export type Aviso = DatosAviso;

export const CAMPOS_AVISO =
  "id, tipo, created_at, candidatura_id, profiles!avisos_profile_id_fkey(full_name, last_name, email), candidaturas(nombre, contacto_nombre, contacto_apellidos), companies(name, slug, situacion_societaria, constitucion_prevista, forma_juridica, denominacion_social), milestones(id, title), candidatura_reuniones(elegida, franjas), acta_id, comite_actas(tipo), dd_items(id, title), work_sessions(id, held_on, kind, title, contribution_hours(hours)), mentor_documentos(id, tipo, profile_id)";

export type FilaAviso = {
  id: string;
  tipo: string;
  created_at: string;
  candidatura_id: string | null;
  profiles: unknown;
  candidaturas: unknown;
  companies: unknown;
  milestones: unknown;
  candidatura_reuniones: unknown;
  acta_id?: string | null;
  comite_actas?: unknown;
  dd_items?: unknown;
  work_sessions?: unknown;
  mentor_documentos?: unknown;
};

export function comoAviso(a: FilaAviso): Aviso {
  const p = a.profiles as { full_name: string | null; last_name: string | null; email: string | null } | null;
  const c = a.candidaturas as { nombre: string; contacto_nombre: string | null; contacto_apellidos: string | null } | null;
  const co = a.companies as (Partial<DatosSocietarios> & { name: string; slug: string }) | null;
  const h = a.milestones as { id: string; title: string } | null;
  const r = a.candidatura_reuniones as { elegida: { inicio?: string } | null; franjas: unknown[] | null } | null;
  const d = a.dd_items as { id: string; title: string } | null;
  const ses = a.work_sessions as
    | { id: string; held_on: string; kind: "sesion" | "trabajo"; title: string; contribution_hours: { hours: number }[] | null }
    | null;
  const md = a.mentor_documentos as { id: string; tipo: "acuerdo" | "anexo_i"; profile_id: string } | null;
  return {
    id: a.id,
    tipo: a.tipo as Aviso["tipo"],
    created_at: a.created_at,
    // Sin cuenta todavía —responde desde su enlace—, por su nombre de contacto
    persona: p ? nombrePersona(p) : nombreCompleto(c?.contacto_nombre, c?.contacto_apellidos) || "Alguien",
    candidaturaId: a.candidatura_id,
    companiaSlug: co?.slug ?? null,
    donde: c?.nombre ?? co?.name ?? null,
    hito: h ? { id: h.id, titulo: h.title } : null,
    situacion: co ? describirSituacion(co) : null,
    reunion: r ? { inicio: r.elegida?.inicio ?? null, franjas: Array.isArray(r.franjas) ? r.franjas.length : 0 } : null,
    actaId: a.acta_id ?? null,
    actaTipo: (a.comite_actas as { tipo: TipoActa } | null)?.tipo ?? null,
    mentor: md ? { id: md.profile_id, documentoId: md.id, tipo: md.tipo } : null,
    punto: d ? { id: d.id, titulo: d.title } : null,
    sesion: ses
      ? {
          id: ses.id,
          fecha: ses.held_on,
          tipo: ses.kind,
          titulo: ses.title,
          horas: (ses.contribution_hours ?? []).reduce((t, h) => t + Math.round(Number(h.hours) * 100), 0) / 100,
        }
      : null,
  };
}

/**
 * «3 correos sin enviar»: el aviso es uno solo y la cuenta se hace al
 * leerlo, así que dice siempre los que quedan.
 */
export async function conCuantosCorreos<T extends Aviso>(
  avisos: T[],
  cliente: { from: Awaited<ReturnType<typeof clienteServidor>>["from"] },
): Promise<T[]> {
  if (avisos.some((a) => a.tipo === "mentores_sin_acuerdo")) {
    const sinAcuerdo = await contarMentoresSinAcuerdo(cliente);
    avisos = avisos.map((a) => (a.tipo === "mentores_sin_acuerdo" ? { ...a, sinAcuerdo } : a));
  }
  if (!avisos.some((a) => a.tipo === "correos_sin_enviar")) return avisos;
  const { count } = await cliente.from("correos").select("id", { count: "exact", head: true }).eq("estado", "sin_enviar");
  return avisos.map((a) => (a.tipo === "correos_sin_enviar" ? { ...a, cuantos: count ?? 0 } : a));
}

/** Los del margen a los que todavía les falta una firma, y el plazo que antes vence */
async function contarMentoresSinAcuerdo(cliente: {
  from: Awaited<ReturnType<typeof clienteServidor>>["from"];
}): Promise<{ cuantos: number; hasta: string | null }> {
  const [{ data: margenes }, { data: firmados }] = await Promise.all([
    cliente.from("mentor_margenes").select("profile_id, hasta, profiles!inner(role, is_active)").eq("profiles.role", "mentor").eq("profiles.is_active", true),
    cliente.from("mentor_documentos").select("profile_id").eq("tipo", "acuerdo").not("contrafirmado_at", "is", null),
  ]);
  const con = new Set((firmados ?? []).map((f) => f.profile_id));
  const faltan = (margenes ?? []).filter((m) => !con.has(m.profile_id));
  return { cuantos: faltan.length, hasta: faltan.map((m) => m.hasta).filter(Boolean).sort()[0] ?? null };
}

/**
 * Los avisos sin cerrar.
 *
 * Los de dirección no van a nadie en concreto (`para` vacío); los demás,
 * a una persona —el mentor principal, quien propuso una reunión—. Los de
 * todo IWL (`para_iwl`) los ve dirección en su lista y el equipo en la
 * suya. RLS ya da a cada uno solo lo suyo; el filtro separa las dos listas
 * para quien ve ambas.
 */
async function avisosSinCerrar(soloMios: string | null, conLosDeIwl = false): Promise<Aviso[]> {
  const supabase = await clienteServidor();
  let consulta = supabase
    .from("avisos")
    .select(CAMPOS_AVISO)
    .is("cerrado_at", null)
    .order("created_at", { ascending: false });
  if (!soloMios) consulta = consulta.is("para", null);
  else if (conLosDeIwl) consulta = consulta.or(`para.eq.${soloMios},para_iwl.is.true`);
  else consulta = consulta.eq("para", soloMios);
  const { data } = await consulta;
  return conCuantosCorreos(((data ?? []) as unknown as FilaAviso[]).map(comoAviso), supabase);
}

/**
 * Un aviso, abierto o cerrado, para la franja de la página a la que lleva.
 * `null` si no existe o no es de quien mira: RLS decide.
 */
export async function leerAviso(
  id: string,
): Promise<(Aviso & { cerradoAt: string | null; cerradoPor: string | null }) | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await clienteServidor();
  const { data } = await supabase
    .from("avisos")
    .select(`${CAMPOS_AVISO}, cerrado_at, cerrador:profiles!avisos_cerrado_por_fkey(full_name, last_name, email)`)
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const fila = data as unknown as FilaAviso & { cerrado_at: string | null; cerrador: unknown };
  const quien = fila.cerrador as { full_name: string | null; last_name: string | null; email: string | null } | null;
  const [aviso] = await conCuantosCorreos([comoAviso(fila)], supabase);
  return { ...aviso, cerradoAt: fila.cerrado_at, cerradoPor: quien ? nombrePersona(quien) : null };
}

/** Los de dirección. Solo los ve dirección: RLS devuelve vacío al resto */
export const leerAvisos = cache(async (): Promise<Aviso[]> => avisosSinCerrar(null));

/**
 * Los que van a una persona concreta: la de la sesión. Al equipo, también
 * los de todo IWL; dirección ya los tiene en su lista.
 */
export const leerAvisosParaMi = cache(
  async (personaId: string, conLosDeIwl = false): Promise<Aviso[]> => avisosSinCerrar(personaId, conLosDeIwl),
);

/**
 * El número de la barra lateral: avisos sin cerrar más altas detenidas.
 * Lo que pide que dirección haga algo, y nada más.
 */
export const contarPendientesDireccion = cache(async (): Promise<number> => {
  const [avisos, altas, revisiones, entrada, sinActa] = await Promise.all([
    leerAvisos(),
    leerAltasEnCurso(),
    leerRevisionesComite(),
    contarEntradaParaDireccion(),
    leerSinActa(),
  ]);
  return avisos.length + altas.filter((a) => a.detenido).length + revisiones.length + entrada + sinActa.length;
});

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { clienteServidor, esIwl, personaActual } from "@/lib/supabase/servidor";
import { clienteServicio } from "@/lib/supabase/servicio";
import { error, ok, traducirError, validar, type Resultado } from "@/lib/acciones/resultado";
import { descartarSubida, leerSubida, subidasDe } from "@/lib/subidas-servidor";
import { notificar, type Evento } from "@/lib/correo";
import { direccionBase } from "@/lib/direccion";
import { nombreCompleto } from "@/lib/etiquetas";
import { ENLACE_REUNION_NO_VALE, normalizarEnlace } from "@/lib/enlaces";
import {
  CONCLUSIONES,
  FORMATOS,
  describirFranja,
  franjaDesdeFormulario,
  leerAsistentes,
  type Franja,
  type Formato,
} from "@/lib/reuniones";

/**
 * Las reuniones con una candidata: se acuerdan en la plataforma.
 *
 * IWL propone franjas, acepta una de las suyas, la cambia o la cancela, y
 * la anota cuando se celebra: con el cliente de sesión, porque las
 * reuniones son de IWL por RLS. Ella elige una franja o propone otras por
 * las funciones de la base (`reunion_elegir`, `reunion_contraproponer`),
 * con su testigo o con su sesión.
 *
 * Cada paso deja su evento en el historial y, si a ella le afecta, un
 * correo (`notificar`). Si el correo no sale, el paso no falla.
 */

async function soloIwl() {
  const persona = await personaActual();
  if (!persona) return { persona: null, fallo: error("Tu sesión ha caducado. Vuelve a entrar.") };
  if (!esIwl(persona.role)) return { persona: null, fallo: error("Las reuniones las lleva el equipo de IWL.") };
  return { persona, fallo: null };
}

const uuid = z.string().uuid();

function refrescar(candidaturaId: string) {
  revalidatePath(`/embudo/${candidaturaId}`);
  revalidatePath("/candidatura", "layout");
  revalidatePath("/cartera");
}

function franjasDe(formData: FormData, minutos: number): Franja[] {
  return [1, 2, 3]
    .map((n) => String(formData.get(`franja_${n}`) ?? ""))
    .map((f) => (f ? franjaDesdeFormulario(f, minutos) : null))
    .filter((f): f is Franja => f !== null);
}

/**
 * El correo a ella, con el enlace por el que entra: el privado si todavía
 * no tiene cuenta, «Tu candidatura» si ya la tiene.
 */
async function avisarla(
  candidaturaId: string,
  evento: Evento,
  datos: Record<string, string | null | undefined>,
  autor?: string | null,
): Promise<"enviado" | "sin_enviar" | "retenido" | null> {
  const { data: c } = await clienteServicio()
    .from("candidaturas")
    .select("nombre, contacto_nombre, contacto_email, token, token_anulado_at, profile_id")
    .eq("id", candidaturaId)
    .maybeSingle();
  if (!c?.contacto_email) return null;
  const base = direccionBase();
  const enlace = c.profile_id || !c.token || c.token_anulado_at ? `${base}/candidatura` : `${base}/candidatura/${c.token}`;
  const r = await notificar(
    { correo: c.contacto_email, nombre: c.contacto_nombre, profileId: c.profile_id },
    evento,
    { nombre: c.contacto_nombre, startup: c.nombre, enlace, ...datos },
    { candidaturaId, autor },
  );
  return r.estado;
}

/**
 * Lo que necesita un correo de reunión (REVISION, 13 nov): las franjas,
 * una por línea; el formato; el enlace de la videollamada o la dirección;
 * quién va de IWL; y, si ya hay fecha, cuándo, para la invitación de
 * calendario. Se lee de la reunión guardada, no del formulario: así el
 * correo dice lo mismo que la pantalla.
 */
async function datosReunion(reunionId: string): Promise<Record<string, string | null>> {
  const servicio = clienteServicio();
  const { data: r } = await servicio
    .from("candidatura_reuniones")
    .select("franjas, elegida, formato, enlace, direccion, personas_iwl")
    .eq("id", reunionId)
    .maybeSingle();
  if (!r) return {};
  const ids = (r.personas_iwl ?? []) as string[];
  const { data: personas } = ids.length
    ? await servicio.from("profiles").select("id, full_name, last_name").in("id", ids)
    : { data: [] };
  const nombres = ids
    .map((id) => personas?.find((p) => p.id === id))
    .filter(Boolean)
    .map((p) => nombreCompleto(p!.full_name, p!.last_name))
    .filter(Boolean);
  const elegida = r.elegida as unknown as Franja | null;
  return {
    reunion_id: reunionId,
    franjas: (r.franjas as unknown as Franja[]).map(describirFranja).join("\n"),
    formato: r.formato,
    enlace_reunion: r.enlace,
    direccion: r.direccion,
    personas_iwl: nombres.join(", ") || null,
    ...(elegida ? { cuando: describirFranja(elegida), inicio: elegida.inicio, fin: elegida.fin } : {}),
  };
}

/**
 * El mismo aviso a quien va de IWL: cuando ella elige fecha o propone
 * otras (REVISION, 13 nov). Con el enlace a la ficha de la candidatura, que
 * es desde donde responden. Si la reunión no dice quién va, a quien la
 * propuso.
 */
async function avisarIwl(
  reunionId: string,
  candidaturaId: string,
  evento: Evento,
  datos: Record<string, string | null | undefined>,
) {
  const servicio = clienteServicio();
  const [{ data: r }, { data: c }] = await Promise.all([
    servicio.from("candidatura_reuniones").select("personas_iwl, propuesta_por").eq("id", reunionId).maybeSingle(),
    servicio.from("candidaturas").select("nombre, contacto_nombre, contacto_apellidos").eq("id", candidaturaId).maybeSingle(),
  ]);
  const ids = ((r?.personas_iwl ?? []) as string[]).length ? (r!.personas_iwl as string[]) : [r?.propuesta_por].filter(Boolean);
  if (!ids.length || !c) return;
  const { data: personas } = await servicio
    .from("profiles")
    .select("id, email, full_name, is_active")
    .in("id", ids as string[]);
  const enlace = `${direccionBase()}/embudo/${candidaturaId}`;
  for (const p of personas ?? []) {
    if (!p.email || p.is_active === false) continue;
    await notificar(
      { correo: p.email, nombre: p.full_name, profileId: p.id },
      evento,
      {
        ...datos,
        nombre: p.full_name,
        startup: c.nombre,
        contacto: nombreCompleto(c.contacto_nombre, c.contacto_apellidos) || c.contacto_nombre,
        enlace,
      },
      { candidaturaId },
    );
  }
}

/*
 * Sin mensaje de vuelta en lo que hace IWL: el acuse es la reunión
 * cambiada, y el formulario que la cambió deja de tener sitio —una
 * propuesta no se propone dos veces, una cancelada no se cancela—. Si el
 * correo salió o no, lo dice el bloque «Correos» de la misma ficha.
 */

/** Cierra los avisos de reunión de una candidatura: IWL ya ha respondido */
async function cerrarAvisos(candidaturaId: string, quien: string) {
  const supabase = await clienteServidor();
  await supabase
    .from("avisos")
    .update({ cerrado_at: new Date().toISOString(), cerrado_por: quien })
    .eq("candidatura_id", candidaturaId)
    .in("tipo", ["reunion_elegida", "reunion_contrapropuesta", "reunion_caducada"])
    .is("cerrado_at", null);
}

// -----------------------------------------------------------------------------
// IWL
// -----------------------------------------------------------------------------

const esquemaPropuesta = z.object({
  candidatura_id: uuid,
  duracion: z.coerce.number().int().min(15).max(240),
  formato: z.enum(["videollamada", "presencial"], { message: "¿Por videollamada o en persona?" }),
  direccion: z.string().trim().optional(),
  nota: z.string().trim().max(600).optional(),
  motivo: z.string().trim().max(600).optional(),
});

/**
 * Proponer fechas. Si ya hay una reunión en juego, estas la sustituyen:
 * otras fechas tras su contrapropuesta, o un cambio de una confirmada, que
 * vuelve a propuesta y se le avisa.
 */
export async function proponerReunion(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(esquemaPropuesta, formData);
  if (fallo) return fallo;
  const { persona, fallo: sinPermiso } = await soloIwl();
  if (sinPermiso) return sinPermiso;

  const franjas = franjasDe(formData, datos.duracion);
  if (franjas.length < 2) {
    return error("Propón al menos dos franjas: con una sola, si no le va, hay que volver a empezar.", {
      franja_2: "Hace falta una segunda franja.",
    });
  }
  if (franjas.some((f) => new Date(f.inicio) <= new Date())) {
    return error("Alguna de las franjas ya ha pasado.", { franja_1: "Tienen que ser fechas por venir." });
  }
  if (datos.formato === "presencial" && !datos.direccion) {
    return error("Falta la dirección.", { direccion: "¿Dónde os veis?" });
  }
  // Un id con forma de uuid; sin exigir versión, que los de la semilla no la llevan
  const personasIwl = formData
    .getAll("iwl")
    .map(String)
    .filter((v) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v));
  if (!personasIwl.length) return error("¿Quién va de IWL?", { iwl: "Marca al menos a una persona." });

  const supabase = await clienteServidor();
  const { data: enJuego } = await supabase
    .from("candidatura_reuniones")
    .select("id, estado")
    .eq("candidatura_id", datos.candidatura_id)
    .in("estado", ["propuesta", "contrapropuesta", "confirmada"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  /*
   * Cambiar una confirmada pide el motivo, como cancelarla: va en el aviso
   * que le llega (REVISION, 11 nov). Lo exige también la base.
   */
  const cambio = enJuego?.estado === "confirmada";
  if (cambio && !datos.motivo) {
    return error("Falta el motivo.", { motivo: "¿Por qué se cambia? Va en el correo que le llega." });
  }

  const fila = {
    estado: "propuesta",
    propuesta_de: "iwl",
    propuesta_at: new Date().toISOString(),
    propuesta_por: persona!.id,
    franjas,
    formato: datos.formato,
    // Lo pone la base al confirmarse (`app.guard_reunion`)
    enlace: null,
    direccion: datos.formato === "presencial" ? datos.direccion : null,
    nota: datos.nota || null,
    personas_iwl: personasIwl,
    elegida: null,
    confirmada_at: null,
    caducada_avisada_at: null,
    cambiada_motivo: cambio ? datos.motivo! : null,
  };
  const { data: guardada, error: falloBase } = enJuego
    ? await supabase.from("candidatura_reuniones").update(fila).eq("id", enJuego.id).select("id").single()
    : await supabase
        .from("candidatura_reuniones")
        .insert({ ...fila, candidatura_id: datos.candidatura_id, created_by: persona!.id })
        .select("id")
        .single();
  if (falloBase || !guardada) return falloBase ? traducirError(falloBase) : error("No se ha podido guardar la reunión.");

  await supabase.from("candidatura_eventos").insert({
    candidatura_id: datos.candidatura_id,
    tipo: "reunion",
    titulo: cambio ? "Reunión cambiada: fechas nuevas" : enJuego ? "Otras fechas para la reunión" : "Reunión propuesta",
    detalle: `${franjas.map(describirFranja).join(" · ")} (Madrid), ${FORMATOS[datos.formato as Formato]}.${datos.motivo ? ` ${datos.motivo}` : ""}`,
    created_by: persona!.id,
  });
  await cerrarAvisos(datos.candidatura_id, persona!.id);

  await avisarla(
    datos.candidatura_id,
    cambio ? "reunion_cambiada" : "reunion_propuesta",
    { nota: datos.nota, motivo: datos.motivo, ...(await datosReunion(guardada.id)) },
    persona!.id,
  );
  refrescar(datos.candidatura_id);
  return ok();
}

/** Aceptar una de las franjas que propuso ella: queda confirmada */
export async function aceptarFranja(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(z.object({ reunion_id: uuid, candidatura_id: uuid, inicio: z.string() }), formData);
  if (fallo) return fallo;
  const { persona, fallo: sinPermiso } = await soloIwl();
  if (sinPermiso) return sinPermiso;

  const supabase = await clienteServidor();
  const { data: r } = await supabase
    .from("candidatura_reuniones")
    .select("estado, franjas, formato, enlace, direccion")
    .eq("id", datos.reunion_id)
    .maybeSingle();
  if (!r || r.estado !== "contrapropuesta") return error("Esa reunión ya no espera respuesta. Vuelve a cargar la página.");
  const franja = (r.franjas as unknown as Franja[]).find((f) => f.inicio === datos.inicio);
  if (!franja) return error("Esa no es una de sus franjas.");
  if (new Date(franja.inicio) <= new Date()) return error("Esa franja ya ha pasado. Propón otras.");

  const { error: falloBase } = await supabase
    .from("candidatura_reuniones")
    .update({ estado: "confirmada", elegida: franja, confirmada_at: new Date().toISOString() })
    .eq("id", datos.reunion_id);
  if (falloBase) return traducirError(falloBase);

  await supabase.from("candidatura_eventos").insert({
    candidatura_id: datos.candidatura_id,
    tipo: "reunion",
    titulo: "Reunión confirmada: IWL acepta una de sus fechas",
    detalle: `${describirFranja(franja)} (Madrid)`,
    created_by: persona!.id,
  });
  await cerrarAvisos(datos.candidatura_id, persona!.id);

  const datosCorreo = await datosReunion(datos.reunion_id);
  await avisarla(
    datos.candidatura_id,
    "reunion_confirmada",
    datosCorreo,
    persona!.id,
  );
  // A quien va de IWL también: el enlace acaba de salir, y no lo tenía nadie
  await avisarIwl(datos.reunion_id, datos.candidatura_id, "reunion_confirmada", datosCorreo);
  refrescar(datos.candidatura_id);
  return ok();
}

/**
 * Otro enlace para una videollamada confirmada. La fecha no cambia: no hay
 * que volver a elegir. Le llega a ella y a quien va de IWL, con la
 * invitación de calendario rehecha.
 */
export async function cambiarEnlaceReunion(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z.object({ reunion_id: uuid, candidatura_id: uuid, enlace: z.string().trim().min(1, "Falta el enlace.") }),
    formData,
  );
  if (fallo) return fallo;
  const { persona, fallo: sinPermiso } = await soloIwl();
  if (sinPermiso) return sinPermiso;
  // Como se copie de Meet, Zoom o Teams: sin https, o la invitación entera
  const enlace = normalizarEnlace(datos.enlace);
  if (!enlace) return error(ENLACE_REUNION_NO_VALE, { enlace: ENLACE_REUNION_NO_VALE });

  const supabase = await clienteServidor();
  const { data: r } = await supabase
    .from("candidatura_reuniones")
    .select("estado, formato, enlace, elegida")
    .eq("id", datos.reunion_id)
    .eq("candidatura_id", datos.candidatura_id)
    .maybeSingle();
  if (r?.estado !== "confirmada" || r.formato !== "videollamada") {
    return error("Esa reunión ya no es una videollamada confirmada. Vuelve a cargar la página.");
  }
  if (r.enlace === enlace) return error("Es el mismo enlace que ya tiene.", { enlace: "Es el que ya tiene." });
  if (new Date((r.elegida as unknown as Franja).fin) <= new Date()) return error("Esa reunión ya ha pasado.");

  const { error: falloBase } = await supabase
    .from("candidatura_reuniones")
    .update({ enlace })
    .eq("id", datos.reunion_id);
  if (falloBase) return traducirError(falloBase);

  await supabase.from("candidatura_eventos").insert({
    candidatura_id: datos.candidatura_id,
    tipo: "reunion",
    titulo: "Enlace de la reunión cambiado",
    detalle: enlace,
    created_by: persona!.id,
  });
  const datosCorreo = await datosReunion(datos.reunion_id);
  const salio = await avisarla(datos.candidatura_id, "reunion_enlace", datosCorreo, persona!.id);
  await avisarIwl(datos.reunion_id, datos.candidatura_id, "reunion_enlace", datosCorreo);
  refrescar(datos.candidatura_id);
  return ok(
    salio === "enviado"
      ? "Enlace cambiado. Le ha llegado un correo con el nuevo."
      : "Enlace cambiado, pero el correo a ella no ha salido. Mira por qué en «Correos».",
  );
}

/** Cancelar, con motivo. Se le avisa */
export async function cancelarReunion(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z.object({ reunion_id: uuid, candidatura_id: uuid, motivo: z.string().trim().min(3, "¿Por qué se cancela?") }),
    formData,
  );
  if (fallo) return fallo;
  const { persona, fallo: sinPermiso } = await soloIwl();
  if (sinPermiso) return sinPermiso;

  const supabase = await clienteServidor();
  const { data: r } = await supabase
    .from("candidatura_reuniones")
    .select("estado, elegida")
    .eq("id", datos.reunion_id)
    .maybeSingle();
  if (!r || !["propuesta", "contrapropuesta", "confirmada"].includes(r.estado)) {
    return error("Esa reunión ya no está en juego.");
  }
  const { error: falloBase } = await supabase
    .from("candidatura_reuniones")
    .update({ estado: "cancelada", cancelada_at: new Date().toISOString(), cancelada_motivo: datos.motivo })
    .eq("id", datos.reunion_id);
  if (falloBase) return traducirError(falloBase);

  await supabase.from("candidatura_eventos").insert({
    candidatura_id: datos.candidatura_id,
    tipo: "reunion",
    titulo: "Reunión cancelada",
    detalle: datos.motivo,
    created_by: persona!.id,
  });
  await cerrarAvisos(datos.candidatura_id, persona!.id);

  const elegida = r.elegida as unknown as Franja | null;
  await avisarla(
    datos.candidatura_id,
    "reunion_cancelada",
    { cuando: elegida ? describirFranja(elegida) : "que teníamos pendiente", motivo: datos.motivo },
    persona!.id,
  );
  refrescar(datos.candidatura_id);
  return ok();
}

// -----------------------------------------------------------------------------
// Ella
// -----------------------------------------------------------------------------

/** Con su testigo, el cliente sin sesión; sin él, el de su sesión */
async function clienteDeElla(token: string | undefined) {
  return token
    ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
        auth: { persistSession: false },
      })
    : await clienteServidor();
}

/** La candidatura de quien responde, para el correo: lo resuelve la reunión, que ya ha validado la base */
async function candidaturaDeReunion(reunionId: string) {
  const { data } = await clienteServicio()
    .from("candidatura_reuniones")
    .select("candidatura_id, elegida, formato, enlace, direccion")
    .eq("id", reunionId)
    .maybeSingle();
  return data;
}

/** Ella elige una de las franjas: queda confirmada */
export async function elegirFranja(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z.object({ reunion_id: uuid, inicio: z.string().min(10), token: z.string().optional() }),
    formData,
  );
  if (fallo) return fallo;

  const supabase = await clienteDeElla(datos.token || undefined);
  const { error: falloBase } = await supabase.rpc("reunion_elegir", {
    p_reunion: datos.reunion_id,
    p_inicio: datos.inicio,
    p_token: datos.token || undefined,
  });
  if (falloBase) return traducirError(falloBase);

  // Su confirmación por correo, con lo que necesita para ir
  const r = await candidaturaDeReunion(datos.reunion_id);
  if (r?.elegida) {
    const datosCorreo = await datosReunion(datos.reunion_id);
    await avisarla(r.candidatura_id, "reunion_confirmada", datosCorreo);
    // Y a quien va de IWL, lo mismo: con su invitación y el enlace
    await avisarIwl(datos.reunion_id, r.candidatura_id, "reunion_confirmada", datosCorreo);
    refrescar(r.candidatura_id);
  }
  revalidatePath(`/candidatura/${datos.token ?? ""}`);
  // Con cuenta y ya preseleccionada, su tarjeta está en su proyecto
  if (!datos.token) revalidatePath("/proyecto");
  // El acuse es la tarjeta cambiada a «Reunión confirmada»
  return ok();
}

/** Ninguna le va: propone dos o tres franjas suyas */
export async function contraproponerReunion(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z.object({
      reunion_id: uuid,
      duracion: z.coerce.number().int().min(15).max(240),
      nota: z.string().trim().max(600).optional(),
      token: z.string().optional(),
    }),
    formData,
  );
  if (fallo) return fallo;

  const franjas = franjasDe(formData, datos.duracion);
  if (franjas.length < 2) {
    return error("Propón al menos dos fechas.", { franja_2: "Hace falta una segunda fecha." });
  }
  if (franjas.some((f) => new Date(f.inicio) <= new Date())) {
    return error("Alguna de las fechas ya ha pasado.", { franja_1: "Tienen que ser fechas por venir." });
  }

  const supabase = await clienteDeElla(datos.token || undefined);
  const { error: falloBase } = await supabase.rpc("reunion_contraproponer", {
    p_reunion: datos.reunion_id,
    p_franjas: franjas,
    p_nota: datos.nota || undefined,
    p_token: datos.token || undefined,
  });
  if (falloBase) return traducirError(falloBase);

  const r = await candidaturaDeReunion(datos.reunion_id);
  if (r) {
    // Sus fechas, a quien va de IWL: con ellas delante se elige
    await avisarIwl(datos.reunion_id, r.candidatura_id, "reunion_contrapropuesta", {
      ...(await datosReunion(datos.reunion_id)),
      nota: datos.nota,
    });
    refrescar(r.candidatura_id);
  }
  revalidatePath(`/candidatura/${datos.token ?? ""}`);
  // Con cuenta y ya preseleccionada, su tarjeta está en su proyecto
  if (!datos.token) revalidatePath("/proyecto");
  // El acuse es la tarjeta cambiada: «Has propuesto otras fechas»
  return ok();
}

// -----------------------------------------------------------------------------
// Anotarla, cuando se celebra
// -----------------------------------------------------------------------------

const esquemaAnotar = z.object({
  candidatura_id: uuid,
  reunion_id: uuid.optional().or(z.literal("")),
  celebrada_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "¿Qué día fue?"),
  de_iwl: z.string().optional(),
  de_candidatura: z.string().optional(),
  notas: z.string().trim().min(10, "Escribe qué se habló: es lo que leerá el comité."),
  conclusion: z.enum(["seguir", "no_seguir", "pendiente"], { message: "¿Cómo quedó?" }),
});

export async function anotarReunion(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(esquemaAnotar, formData);
  if (fallo) return fallo;
  const { persona, fallo: sinPermiso } = await soloIwl();
  if (sinPermiso) return sinPermiso;

  const asistentes = leerAsistentes(datos.de_iwl ?? null, datos.de_candidatura ?? null);
  if (!asistentes.length) {
    return error("¿Quién estuvo?", { de_iwl: "Al menos una persona." });
  }

  const supabase = await clienteServidor();
  const fila = {
    estado: "celebrada",
    celebrada_on: datos.celebrada_on,
    asistentes,
    notas: datos.notas,
    conclusion: datos.conclusion,
  };

  // Anotar la confirmada, o una reunión que no se acordó desde aquí
  const { data: reunion, error: falloBase } = datos.reunion_id
    ? await supabase.from("candidatura_reuniones").update(fila).eq("id", datos.reunion_id).select("id").single()
    : await supabase
        .from("candidatura_reuniones")
        .insert({ ...fila, candidatura_id: datos.candidatura_id, created_by: persona!.id })
        .select("id")
        .single();
  if (falloBase || !reunion) return falloBase ? traducirError(falloBase) : error("Esa reunión ya no está.");

  // Los adjuntos, al expediente, colgando de la reunión. Ya están en
  // Storage: los subió el navegador (`prepararSubida`)
  for (const subida of subidasDe(formData, "adjuntos")) {
    const fichero = await leerSubida(
      supabase,
      "candidaturas",
      "reunion",
      subida.ruta,
      subida.nombre,
      `${datos.candidatura_id}/`,
    );
    if ("error" in fichero) return error(fichero.error, { adjuntos: fichero.error });
    const { error: falloFicha } = await supabase.from("candidatura_documentos").insert({
      candidatura_id: datos.candidatura_id,
      reunion_id: reunion.id,
      nombre: fichero.nombre,
      storage_path: fichero.ruta,
      mime: fichero.tipo,
      bytes: fichero.tamano,
      created_by: persona!.id,
    });
    if (falloFicha) {
      await descartarSubida("candidaturas", fichero.ruta);
      return traducirError(falloFicha);
    }
  }

  await supabase.from("candidatura_eventos").insert({
    candidatura_id: datos.candidatura_id,
    tipo: "reunion",
    ocurrido_on: datos.celebrada_on,
    titulo: `Reunión · ${CONCLUSIONES[datos.conclusion]}`,
    detalle: datos.notas,
    created_by: persona!.id,
  });

  refrescar(datos.candidatura_id);
  return ok();
}

// -----------------------------------------------------------------------------
// La sala fija de cada persona de IWL, en Mi cuenta
// -----------------------------------------------------------------------------

/** Guardar la propia sala, o quitarla dejándola vacía */
export async function guardarMiSala(formData: FormData): Promise<Resultado> {
  const { persona, fallo } = await soloIwl();
  if (fallo) return fallo;
  const enlace = normalizarEnlace(String(formData.get("sala") ?? ""));
  if (enlace === null) return error(ENLACE_REUNION_NO_VALE, { sala: ENLACE_REUNION_NO_VALE });

  const supabase = await clienteServidor();
  const { error: falloBase } = enlace
    ? await supabase
        .from("salas_reuniones")
        .upsert({ profile_id: persona!.id, enlace, updated_at: new Date().toISOString() })
    : await supabase.from("salas_reuniones").delete().eq("profile_id", persona!.id);
  if (falloBase) return traducirError(falloBase);
  revalidatePath("/perfil");
  return ok(
    enlace
      ? "Guardada. Se usará en las videollamadas que propongas desde ahora y en las que estén por confirmar."
      : "Sin sala fija: cada videollamada tendrá la suya, en Jitsi.",
  );
}

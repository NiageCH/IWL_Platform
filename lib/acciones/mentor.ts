"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { error, ok, textoObligatorio, traducirError, uuid, validar, type Resultado } from "@/lib/acciones/resultado";
import { crearMentor, enviarAccesoMentor } from "@/lib/avisar-mentor";
import type { ResultadoAcceso } from "@/lib/avisar-candidata";
import { notificar } from "@/lib/correo";
import { leerPlantillaMentor } from "@/lib/datos/mentor";
import { direccionBase } from "@/lib/direccion";
import { normalizarLinkedin } from "@/lib/linkedin";
import {
  OTROS,
  SECTORES_MENTOR,
  completarAcuerdoMentor,
  erroresPlantillaMentor,
  faltanEn,
  plantillaAnexoI,
  problemaMentorParaEnviar,
  type PerfilMentor,
} from "@/lib/mentor-texto";
import { faltanMarcas } from "@/lib/nda-formato";
import { lugarDelNda, origen } from "@/lib/nda-servidor";
import { clienteServicio } from "@/lib/supabase/servicio";
import { clienteServidor, personaActual } from "@/lib/supabase/servidor";

/**
 * El alta de un mentor y las firmas de su Acuerdo (REVISION, 28 dic).
 *
 * Firmar y contrafirmar van con la clave de servicio porque la IP y el
 * navegador solo los sabe el servidor, así que aquí se mira antes quién
 * es; la base lo vuelve a mirar.
 */

function refrescar() {
  revalidatePath("/admin", "layout");
  revalidatePath("/cartera", "layout");
  revalidatePath("/tu-acuerdo");
  revalidatePath("/perfil");
}

async function direccion(): Promise<{ id: string; fallo?: undefined } | { fallo: Resultado }> {
  const persona = await personaActual();
  if (!persona) return { fallo: error("Tu sesión ha caducado. Vuelve a entrar.") };
  if (persona.role !== "admin_iwl") return { fallo: error("Los mentores los da de alta la dirección de IWL.") };
  return { id: persona.id };
}

// -----------------------------------------------------------------------------
// El alta
// -----------------------------------------------------------------------------

function comoQuedo(r: ResultadoAcceso, creada: boolean): Resultado {
  if (!r.ok) return error(`No se ha podido ${creada ? "dar de alta" : "enviar"}: ${r.motivo}.`);
  const cuenta = creada ? "Cuenta creada. " : "";
  if (r.envio === "enviado") return ok(`${cuenta}Le ha salido un correo a ${r.correo} para que elija su contraseña y firme su Acuerdo.`);
  if (r.envio === "retenido") {
    return ok(`${cuenta}Su correo está retenido por el modo pruebas: no le ha llegado. Se puede leer en su ficha.`);
  }
  return ok(
    `${cuenta}Su correo no ha salido: ${(r.error ?? "sin motivo").replace(/\.$/, "")}. ${r.apuntado ? "Se reintenta" : "Se vuelve a enviar"} desde su ficha.`,
  );
}

const esquemaAlta = z.object({
  nombre: textoObligatorio(1, "Falta su nombre."),
  apellidos: textoObligatorio(1, "Faltan sus apellidos: salen en el Acuerdo."),
  correo: z.string().trim().email("Ese correo no parece un correo."),
});

export async function darDeAltaMentor(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(esquemaAlta, formData);
  if (fallo) return fallo;
  const quien = await direccion();
  if (quien.fallo) return quien.fallo;
  const r = await crearMentor(datos, quien.id);
  refrescar();
  return comoQuedo(r, true);
}

export async function reenviarAccesoMentor(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(z.object({ id: uuid }), formData);
  if (fallo) return fallo;
  const quien = await direccion();
  if (quien.fallo) return quien.fallo;
  const r = await enviarAccesoMentor(datos.id, quien.id);
  refrescar();
  return comoQuedo(r, false);
}

// -----------------------------------------------------------------------------
// La plantilla y quién contrafirma, en Programa
// -----------------------------------------------------------------------------

const esquemaPlantilla = z.object({
  texto: z
    .string()
    .trim()
    .min(200, "Eso es demasiado corto para un Acuerdo. Pega el texto entero de la plantilla validada.")
    .superRefine((texto, ctx) => {
      const sinMarcas = faltanMarcas(texto);
      if (sinMarcas) return ctx.addIssue({ code: "custom", message: sinMarcas });
      const errores = erroresPlantillaMentor(texto);
      if (errores.length) ctx.addIssue({ code: "custom", message: `${errores.join(". ")}.` });
    }),
});

export async function guardarPlantillaMentor(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(esquemaPlantilla, formData);
  if (fallo) return fallo;
  const vigente = await leerPlantillaMentor();
  if (vigente?.texto.trim() === datos.texto) return error("Es el mismo texto que la versión vigente. No hace falta otra.");

  const supabase = await clienteServidor();
  const { data, error: falloBase } = await supabase
    .from("mentor_plantillas")
    .insert({ texto: datos.texto, version: 0, hash: "" })
    .select("version")
    .single();
  if (falloBase) {
    if (falloBase.code === "42501") return error("La plantilla del Acuerdo de mentor la cambia la dirección de IWL.");
    return traducirError(falloBase);
  }
  refrescar();
  const problema = problemaMentorParaEnviar(datos.texto);
  return ok(
    problema
      ? `Guardada como versión ${data.version}, pero no se puede firmar todavía. ${problema}`
      : `Guardada como versión ${data.version}. Quien firme desde ahora firmará este texto.`,
  );
}

const esquemaContrafirmante = z.object({
  profile_id: z.string().uuid("Elige a quien firma por IWL."),
  nombre: textoObligatorio(3, "Su nombre, como sale en el texto."),
  cargo: textoObligatorio(3, "Su cargo, como sale en el texto."),
});

export async function guardarContrafirmante(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(esquemaContrafirmante, formData);
  if (fallo) return fallo;
  const supabase = await clienteServidor();
  const { data: p } = await supabase.from("profiles").select("role, is_active").eq("id", datos.profile_id).maybeSingle();
  if (p?.role !== "admin_iwl" || !p.is_active) return error("Tiene que ser una cuenta de dirección con acceso.");
  const { data, error: falloBase } = await supabase
    .from("platform_settings")
    .update({ value: datos })
    .eq("key", "mentor_contrafirmante")
    .select("key");
  if (falloBase) return traducirError(falloBase);
  if (!data?.length) return error("Quién contrafirma lo decide la dirección de IWL.");
  refrescar();
  return ok(`Guardado. Los Acuerdos de mentor los contrafirma ${datos.nombre}, desde su cuenta.`);
}

// -----------------------------------------------------------------------------
// Firmar
// -----------------------------------------------------------------------------

const linea = (minimo: number, mensaje: string, maximo = 300) =>
  z.string({ message: mensaje }).trim().min(minimo, mensaje).max(maximo, `Demasiado largo: como mucho ${maximo} caracteres.`);

const esquemaFirma = z.object({
  tipo: z.enum(["acuerdo", "anexo_i"]),
  plantilla_id: uuid,
  nombre: linea(1, "Falta tu nombre.", 120),
  apellidos: linea(1, "Faltan tus apellidos.", 160),
  documento: linea(5, "Falta tu DNI, NIE o pasaporte.", 40),
  domicilio: linea(8, "Falta tu domicilio: calle, número, código postal y ciudad."),
  telefono: linea(6, "Falta tu teléfono.", 40),
  trayectoria: linea(20, "Cuéntanos tu trayectoria en un par de frases.", 3000),
  areas: linea(3, "Di en qué eres especialista.", 1000),
  otros_sectores: z.string().trim().max(200).optional().transform((v) => v ?? ""),
  disponibilidad: linea(3, "Di de cuánto tiempo dispones, más o menos.", 500),
  relaciones: linea(3, "Si no tienes ninguna, escribe «Ninguna».", 3000),
  perfil_publico: z.string().trim().max(300).optional().transform((v) => v ?? ""),
  acepto: z.literal("si", { message: "Para firmar, marca que lo has leído." }),
});

/**
 * El mentor firma su Acuerdo, o un Anexo I que sustituye al que tiene. El
 * texto lo completa el servidor con sus datos, no lo que mande el navegador:
 * el hash es el de lo que sale de aquí.
 */
export async function firmarDocumentoMentor(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(esquemaFirma, formData);
  if (fallo) return fallo;
  // `validar` se queda con una casilla por nombre, y aquí van varias
  const sectores = SECTORES_MENTOR.filter((s) => formData.getAll("sectores").includes(s));
  if (!sectores.length) return error("Marca al menos un sector.", { sectores: "Marca al menos uno." });
  if (sectores.includes(OTROS) && !datos.otros_sectores) {
    return error("Has marcado «Otros»: di cuáles.", { otros_sectores: "Di cuáles." });
  }

  const persona = await personaActual();
  if (!persona) return error("Tu sesión ha caducado. Vuelve a entrar.");
  if (persona.role !== "mentor") return error("Este Acuerdo lo firma el mentor, con su cuenta.");

  const plantilla = await leerPlantillaMentor(datos.tipo === "anexo_i" ? datos.plantilla_id : undefined);
  if (!plantilla || plantilla.id !== datos.plantilla_id) {
    return error("El Acuerdo ha cambiado mientras lo leías. Vuelve a cargar la página y lee la versión nueva.");
  }

  const { tipo, nombre, apellidos, plantilla_id } = datos;
  const perfil: PerfilMentor = {
    documento: datos.documento,
    domicilio: datos.domicilio,
    telefono: datos.telefono,
    trayectoria: datos.trayectoria,
    areas: datos.areas,
    sectores,
    otros_sectores: sectores.includes(OTROS) ? datos.otros_sectores : "",
    disponibilidad: datos.disponibilidad,
    relaciones: datos.relaciones,
    perfil_publico: datos.perfil_publico,
  };
  const texto = completarAcuerdoMentor(tipo === "acuerdo" ? plantilla.texto : plantillaAnexoI(plantilla.texto), {
    ...perfil,
    nombre_apellidos: `${nombre} ${apellidos}`,
    correo: persona.email ?? "",
    lugar: await lugarDelNda(),
  });
  const faltan = faltanEn(texto);
  if (faltan.length) return error(`Al documento le falta: ${faltan.join(", ")}. Rellénalo y vuelve a firmar.`);

  const { ip, ua } = await origen();
  const { error: falloFirma } = await clienteServicio().rpc("firmar_documento_mentor", {
    p_profile: persona.id,
    p_tipo: tipo,
    p_plantilla: plantilla_id,
    p_texto: texto,
    p_datos: { ...perfil },
    p_nombre: nombre,
    p_apellidos: apellidos,
    p_ip: ip ?? "",
    p_ua: ua ?? "",
  });
  if (falloFirma) return traducirError(falloFirma);

  // Si dio su LinkedIn, sale también junto a su nombre, como en las demás cuentas
  const linkedin = normalizarLinkedin(perfil.perfil_publico);
  if (linkedin) await (await clienteServidor()).from("profiles").update({ linkedin_url: linkedin }).eq("id", persona.id);

  refrescar();
  // El acuse es la pantalla cambiada: «Firmado, falta la firma de IWL»
  return ok();
}

/** IWL firma. Solo quien está elegido en Programa, desde su propia cuenta */
export async function contrafirmarDocumentoMentor(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(z.object({ id: uuid }), formData);
  if (fallo) return fallo;
  const quien = await direccion();
  if (quien.fallo) return quien.fallo;

  const { ip, ua } = await origen();
  const servicio = clienteServicio();
  const { error: falloFirma } = await servicio.rpc("contrafirmar_documento_mentor", {
    p_documento: datos.id,
    p_profile: quien.id,
    p_ip: ip ?? "",
    p_ua: ua ?? "",
  });
  if (falloFirma) return traducirError(falloFirma);

  const { data: d } = await servicio
    .from("mentor_documentos")
    .select("tipo, profile_id, profiles!mentor_documentos_profile_id_fkey(email, full_name)")
    .eq("id", datos.id)
    .single();
  const p = d?.profiles as unknown as { email: string | null; full_name: string | null } | null;
  if (d && p?.email) {
    // Si no sale queda en Correos, con su aviso: la firma ya está hecha
    await notificar(
      { correo: p.email, nombre: p.full_name, profileId: d.profile_id },
      "mentor_firmado",
      { nombre: p.full_name, tipo: d.tipo, enlace: `${direccionBase()}/perfil#documentos` },
      { autor: quien.id },
    );
  }
  refrescar();
  return ok();
}

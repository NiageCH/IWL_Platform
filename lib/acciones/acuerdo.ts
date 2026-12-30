"use server";

import { ORDEN_ESTADIOS_TUPLA } from "@/lib/estadios";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { clienteServidor, esIwl, personaActual } from "@/lib/supabase/servidor";
import { clienteServicio } from "@/lib/supabase/servicio";
import { error, ok, traducirError, validar, type Resultado } from "@/lib/acciones/resultado";
import { leerFirmantes, type Situacion } from "@/lib/societario";
import { erroresPlantillaAcuerdo, problemaAcuerdoParaProponer } from "@/lib/acuerdo-texto";
import { notificar } from "@/lib/correo";
import { faltanMarcas } from "@/lib/nda-formato";
import { origen } from "@/lib/nda-servidor";
import { direccionBase } from "@/lib/direccion";
import { RUTA_PROPUESTA } from "@/lib/anexo-versiones";

/** Las fundadoras de una compañía, con su correo: a quien se avisa del Acuerdo */
async function fundadorasDe(companyId: string) {
  const { data } = await clienteServicio()
    .from("company_members")
    .select("profile_id, profiles ( email, full_name ), companies ( name )")
    .eq("company_id", companyId)
    .eq("member_role", "fundadora");
  return (data ?? []).flatMap((m) => {
    const p = m.profiles as unknown as { email: string | null; full_name: string | null } | null;
    const c = m.companies as unknown as { name: string } | null;
    return p?.email ? [{ profileId: m.profile_id, correo: p.email, nombre: p.full_name, compania: c?.name ?? "" }] : [];
  });
}

/**
 * El Anexo como propuesta de Acuerdo, y firmar el Acuerdo desde la
 * compañía en entrada.
 *
 * Todo va con la sesión: quién propone, acepta o firma lo dice la base
 * (`guard_estado_anexo`, `firmar_acuerdo`). Aquí se valida la forma y se
 * traduce el error.
 *
 * Casi ninguna devuelve mensaje: cada formulario vive en un estado del
 * Anexo que su propio éxito cambia, así que el acuse es la pantalla. Los
 * comentarios sí, porque su formulario se queda montado.
 */

const uuid = z.string().uuid();
const slug = z.string().trim().min(1);

function refrescar(s: string) {
  revalidatePath("/proyecto", "layout");
  revalidatePath(`/cartera/${s}`, "layout");
  revalidatePath("/cartera");
  revalidatePath("/embudo", "layout");
}

async function soloIwl() {
  const persona = await personaActual();
  if (!persona) return { persona: null, fallo: error("Tu sesión ha caducado. Vuelve a entrar.") };
  if (!esIwl(persona.role)) return { persona: null, fallo: error("Eso lo hace el equipo de IWL.") };
  return { persona, fallo: null };
}

const texto = z
  .union([z.string(), z.null()])
  .optional()
  .transform((v) => (v ?? "").trim() || null);

export async function proponerAnexo(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z.object({
      id: uuid,
      slug,
      firmantes: texto,
      representante: texto,
      equity_fuera_motivo: texto,
      constitucion_prevista: texto,
    }),
    formData,
  );
  if (fallo) return fallo;
  const { fallo: sinPermiso } = await soloIwl();
  if (sinPermiso) return sinPermiso;

  const supabase = await clienteServidor();
  const { data: anexo } = await supabase
    .from("annexes")
    .select("id, company_id, companies ( situacion_societaria )")
    .eq("id", datos.id)
    .maybeSingle();
  if (!anexo) return error("Ese Anexo no existe o no está a tu alcance.");

  const situacion = (anexo.companies as unknown as { situacion_societaria: Situacion | null } | null)
    ?.situacion_societaria;
  if (!situacion) {
    return error("Antes de proponer el Acuerdo hace falta la situación societaria: de ella depende quién firma.");
  }
  if (situacion === "constituida" && !datos.representante) {
    return error("Falta quién firma en nombre de la sociedad.", { representante: "¿Quién la representa?" });
  }
  const firmantes = leerFirmantes(situacion, datos.firmantes, datos.representante);
  if (!firmantes.length) {
    return error("Falta quién firma el Acuerdo.", { firmantes: "Una persona por línea." });
  }

  /*
   * Sin sociedad, el equity se materializa al constituirla: el hito
   * «Constituir la sociedad» necesita su fecha prevista, y la base lo exige
   * para proponer. Se pone aquí, en el mismo paso, en vez de mandar a
   * buscar el hito a otra pantalla.
   */
  if (situacion !== "constituida" && datos.constitucion_prevista) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.constitucion_prevista)) {
      return error("La fecha se escribe como 2027-01-15.", { constitucion_prevista: "Fecha no válida." });
    }
    const { error: falloHito } = await supabase
      .from("milestones")
      .update({ due_date: datos.constitucion_prevista })
      .eq("company_id", anexo.company_id)
      .eq("origin", "societario")
      .neq("status", "cumplido");
    if (falloHito) return traducirError(falloHito);
  }

  const { data, error: falloBase } = await supabase
    .from("annexes")
    .update({ firmantes, equity_fuera_motivo: datos.equity_fuera_motivo, status: "propuesto" })
    .eq("id", datos.id)
    .eq("status", "borrador")
    .select("id");
  if (falloBase) {
    if (/horquilla/.test(falloBase.message)) {
      return error(falloBase.message, { equity_fuera_motivo: "Escribe por qué se sale." });
    }
    if (/Constituir la sociedad/.test(falloBase.message)) {
      return error(falloBase.message, { constitucion_prevista: "¿Para cuándo está prevista?" });
    }
    return traducirError(falloBase);
  }
  if (!data?.length) return error("No se ha propuesto: el Anexo ya no está en borrador.");

  // Qué propuesta es: desde la segunda, el correo dice que hay cambios
  const { count: propuestas } = await supabase
    .from("anexo_versiones")
    .select("id", { count: "exact", head: true })
    .eq("annex_id", datos.id)
    .eq("momento", "propuesto");

  // A cada fundadora, su aviso por correo. Si no sale, queda para reintentar
  const { persona } = await soloIwl();
  for (const f of await fundadorasDe(anexo.company_id)) {
    await notificar(
      { correo: f.correo, nombre: f.nombre, profileId: f.profileId },
      "acuerdo_propuesto",
      { nombre: f.nombre, startup: f.compania, propuesta: propuestas ?? 1, enlace: `${direccionBase()}${RUTA_PROPUESTA}` },
      { companyId: anexo.company_id, autor: persona?.id },
    );
  }

  refrescar(datos.slug);
  return ok();
}

export async function volverABorrador(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(z.object({ id: uuid, slug }), formData);
  if (fallo) return fallo;
  const { fallo: sinPermiso } = await soloIwl();
  if (sinPermiso) return sinPermiso;

  const supabase = await clienteServidor();
  const { data, error: falloBase } = await supabase
    .from("annexes")
    .update({ status: "borrador" })
    .eq("id", datos.id)
    .in("status", ["propuesto", "comentado", "aceptado"])
    .select("id");
  if (falloBase) return traducirError(falloBase);
  if (!data?.length) return error("Ese Anexo ya no está propuesto.");

  refrescar(datos.slug);
  return ok();
}

export async function comentarAnexo(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z.object({
      annex_id: uuid,
      company_id: uuid,
      slug,
      texto: z.string().trim().min(3, "Escribe qué quieres comentar."),
    }),
    formData,
  );
  if (fallo) return fallo;

  const supabase = await clienteServidor();
  const { error: falloBase } = await supabase
    .from("anexo_comentarios")
    .insert({ annex_id: datos.annex_id, company_id: datos.company_id, texto: datos.texto });
  if (falloBase) return traducirError(falloBase);

  refrescar(datos.slug);
  return ok("Enviado. Te responderemos aquí mismo. Si con la respuesta cambia algo, verás la propuesta nueva para aceptarla.");
}

export async function responderComentarioAnexo(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z.object({ id: uuid, slug, respuesta: z.string().trim().min(3, "Escribe la respuesta.") }),
    formData,
  );
  if (fallo) return fallo;
  const { fallo: sinPermiso } = await soloIwl();
  if (sinPermiso) return sinPermiso;

  const supabase = await clienteServidor();
  const { data, error: falloBase } = await supabase
    .from("anexo_comentarios")
    .update({ respuesta: datos.respuesta })
    .eq("id", datos.id)
    .select("company_id, profile_id, companies ( name ), profiles!anexo_comentarios_profile_id_fkey ( email, full_name )");
  if (falloBase) return traducirError(falloBase);
  if (!data?.length) return error("No se ha guardado la respuesta.");

  // A quien comentó, la respuesta por correo
  const c = data[0];
  const ella = c.profiles as unknown as { email: string | null; full_name: string | null } | null;
  if (ella?.email) {
    const { persona } = await soloIwl();
    await notificar(
      { correo: ella.email, nombre: ella.full_name, profileId: c.profile_id },
      "respuesta_comentario",
      {
        nombre: ella.full_name,
        sobre: `el Acuerdo de ${(c.companies as unknown as { name: string } | null)?.name ?? "tu compañía"}`,
        respuesta: datos.respuesta,
        enlace: `${direccionBase()}${RUTA_PROPUESTA}`,
      },
      { companyId: c.company_id, autor: persona?.id },
    );
  }

  refrescar(datos.slug);
  return ok();
}

const esquemaPlantilla = z.object({
  texto: z
    .string()
    .trim()
    .min(200, "Eso es demasiado corto para un Acuerdo. Pega el texto entero de la plantilla validada.")
    .superRefine((t, ctx) => {
      const sinMarcas = faltanMarcas(t);
      if (sinMarcas) return ctx.addIssue({ code: "custom", message: sinMarcas });
      const errores = erroresPlantillaAcuerdo(t);
      if (errores.length) ctx.addIssue({ code: "custom", message: `${errores.join(". ")}.` });
    }),
});

/** El texto del Acuerdo, en Programa. Vale para lo que se proponga desde ahora */
export async function guardarPlantillaAcuerdo(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(esquemaPlantilla, formData);
  if (fallo) return fallo;
  const supabase = await clienteServidor();
  const { data: vigente } = await supabase
    .from("acuerdo_plantillas")
    .select("texto")
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (vigente?.texto.trim() === datos.texto) return error("Es el mismo texto que la versión vigente. No hace falta otra.");
  const { data, error: falloBase } = await supabase
    .from("acuerdo_plantillas")
    .insert({ texto: datos.texto, version: 0, hash: "" })
    .select("version")
    .single();
  if (falloBase) {
    if (falloBase.code === "42501") return error("La plantilla del Acuerdo la cambia la dirección de IWL.");
    return traducirError(falloBase);
  }
  revalidatePath("/admin", "layout");
  const problema = problemaAcuerdoParaProponer(datos.texto);
  return ok(
    problema
      ? `Guardada como versión ${data.version}, pero no se puede usar todavía. ${problema}`
      : `Guardada como versión ${data.version}. Va en las propuestas que se envíen desde ahora; las enviadas no cambian.`,
  );
}

export async function aceptarAnexo(formData: FormData): Promise<Resultado> {
  // La versión que tenía delante: si ya hay otra, la base no la acepta
  const { datos, fallo } = validar(z.object({ id: uuid, version: uuid, slug }), formData);
  if (fallo) return fallo;

  const supabase = await clienteServidor();
  const { error: falloBase } = await supabase.rpc("aceptar_anexo", { p_anexo: datos.id, p_version: datos.version });
  if (falloBase) return traducirError(falloBase);

  refrescar(datos.slug);
  return ok();
}

/**
 * Firma ella la propuesta que aceptó (REVISION, 30 dic). Va con la clave de
 * servicio porque la IP y el navegador solo los sabe el servidor; quién es
 * sale de su sesión, y la base comprueba que es de esa compañía.
 */
export async function firmarPropuesta(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z.object({
      version: uuid,
      slug,
      nombre: z.string({ message: "¿Quién eres de quienes firman?" }).trim().min(1, "¿Quién eres de quienes firman?"),
      documento: z.string().trim().min(5, "Falta tu DNI, NIE o pasaporte.").max(40, "Demasiado largo."),
      acepto: z.literal("si", { message: "Para firmar, marca que lo has leído." }),
    }),
    formData,
  );
  if (fallo) return fallo;
  const persona = await personaActual();
  if (!persona) return error("Tu sesión ha caducado. Vuelve a entrar.");

  const { ip, ua } = await origen();
  const { error: falloBase } = await clienteServicio().rpc("firmar_propuesta", {
    p_version: datos.version,
    p_profile: persona.id,
    p_nombre: datos.nombre,
    p_documento: datos.documento,
    p_ip: ip ?? "",
    p_ua: ua ?? "",
  });
  if (falloBase) return traducirError(falloBase);
  refrescar(datos.slug);
  return ok();
}

const etapaYPerfil = {
  stage: z.enum(["pre_semilla", "semilla", "serie_a"], { message: "¿En qué etapa entra?" }),
  tech_profile: z.enum(["software", "software_ia", "hardware"], { message: "¿Qué perfil técnico tiene?" }),
};

/** Firma IWL, cuando ya han firmado todas. Pasa la compañía a incubación */
export async function contrafirmarPropuesta(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(z.object({ version: uuid, slug, ...etapaYPerfil }), formData);
  if (fallo) return fallo;
  const { persona, fallo: sinPermiso } = await soloIwl();
  if (sinPermiso) return sinPermiso;

  const { ip, ua } = await origen();
  const servicio = clienteServicio();
  const { error: falloBase } = await servicio.rpc("contrafirmar_propuesta", {
    p_version: datos.version,
    p_profile: persona.id,
    p_stage: datos.stage,
    p_tech_profile: datos.tech_profile,
    p_ip: ip ?? "",
    p_ua: ua ?? "",
  });
  if (falloBase) return traducirError(falloBase);

  /*
   * A cada fundadora, el Acuerdo firmado por las dos partes (REVISION, 30
   * dic). Si no sale, la firma vale igual, y queda en «Correos» para reintentar.
   */
  const { data: v } = await servicio.from("anexo_versiones").select("annex_id, company_id").eq("id", datos.version).single();
  for (const f of v ? await fundadorasDe(v.company_id) : []) {
    await notificar(
      { correo: f.correo, nombre: f.nombre, profileId: f.profileId },
      "acuerdo_firmado",
      { nombre: f.nombre, startup: f.compania, annex_id: v!.annex_id, enlace: `${direccionBase()}/proyecto` },
      { companyId: v!.company_id, autor: persona.id },
    );
  }

  refrescar(datos.slug);
  return ok();
}

const esquemaFirma = z.object({
  company_id: uuid,
  slug,
  ...etapaYPerfil,
  firmado_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "¿Qué día se firma?"),
});

export async function firmarAcuerdo(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(esquemaFirma, formData);
  if (fallo) return fallo;
  const { fallo: sinPermiso } = await soloIwl();
  if (sinPermiso) return sinPermiso;

  const supabase = await clienteServidor();
  const { error: falloBase } = await supabase.rpc("firmar_acuerdo", {
    p_company: datos.company_id,
    p_stage: datos.stage,
    p_tech_profile: datos.tech_profile,
    p_firmado_on: datos.firmado_on,
  });
  if (falloBase) return traducirError(falloBase);

  refrescar(datos.slug);
  return ok();
}

/**
 * Cambiar el estadio (REVISION, 22 nov): sustituye a «Pasar a
 * Aceleración». Dirección, con motivo, y solo hacia arriba; lo comprueba la
 * base. Al salir de idea, lo que estaba por construir pasa a por entregar.
 */
export async function cambiarEstadio(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z.object({
      company_id: uuid,
      slug,
      estadio: z.enum(ORDEN_ESTADIOS_TUPLA, { message: "¿A qué estadio pasa?" }),
      motivo: z.string().trim().min(10, "Escribe el motivo: queda en el registro y le llega al mentor principal."),
    }),
    formData,
  );
  if (fallo) return fallo;

  const persona = await personaActual();
  if (!persona) return error("Tu sesión ha caducado. Vuelve a entrar.");
  if (persona.role !== "admin_iwl") return error("El estadio lo cambia la dirección de IWL.");

  const supabase = await clienteServidor();
  const { error: falloBase } = await supabase.rpc("cambiar_estadio", {
    p_company: datos.company_id,
    p_estadio: datos.estadio,
    p_motivo: datos.motivo,
  });
  if (falloBase) return traducirError(falloBase);

  refrescar(datos.slug);
  return ok();
}


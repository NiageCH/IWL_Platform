import "server-only";
import { clienteServicio } from "@/lib/supabase/servicio";
import { direccionBase } from "@/lib/direccion";
import { escribirCorreo, type Adjunto, type DatosCorreo, type Evento } from "@/lib/correo/plantillas";
import { pdfDelAcuerdo } from "@/lib/acuerdo-documento";
import { proveedor } from "@/lib/correo/proveedores";
import { leerAjusteModoPruebas, seRetiene, type ModoPruebas } from "@/lib/correo/modo-pruebas";

export { NOMBRE_EVENTO, type Evento } from "@/lib/correo/plantillas";

/**
 * El correo de la plataforma: una sola entrada, `notificar`.
 *
 * Escribe el correo del evento, lo apunta en `correos`, lo entrega el
 * proveedor que haya y apunta en qué quedó. Nunca lanza: si el proveedor
 * falla, o no hay ninguno, la acción que lo provocó sigue adelante y el
 * correo queda «sin enviar», con «Reintentar» en la ficha.
 *
 * Usa la clave de servicio para escribir el registro. Quién puede provocar
 * cada envío lo comprueba la acción que llama, antes.
 */

export interface Destinatario {
  correo: string;
  nombre?: string | null;
  profileId?: string | null;
}

export interface Contexto {
  candidaturaId?: string | null;
  companyId?: string | null;
  autor?: string | null;
}

export interface ResultadoCorreo {
  id: string | null;
  /** Retenido: el modo pruebas no lo deja salir a esa dirección */
  estado: "enviado" | "sin_enviar" | "retenido";
  error?: string;
}

export const MOTIVO_RETENIDO = "Retenido: modo pruebas";

/** El modo pruebas, como esté ahora. Se lee en cada envío: cambia sin desplegar */
export async function leerModoPruebas(): Promise<ModoPruebas> {
  const { data } = await clienteServicio()
    .from("platform_settings")
    .select("value")
    .eq("key", "correo_modo_pruebas")
    .maybeSingle();
  return leerAjusteModoPruebas(data?.value);
}

/**
 * Lo que solo se puede preparar al enviar y no se guarda: el enlace para
 * fijar la contraseña. Se genera en cada intento, nuevo.
 */
export async function enlaceDeAcceso(correo: string, siguiente = "/cambiar-contrasena"): Promise<string> {
  const { data, error } = await clienteServicio().auth.admin.generateLink({
    type: "recovery",
    email: correo,
    options: { redirectTo: `${direccionBase()}/auth/confirmar?siguiente=${encodeURIComponent(siguiente)}` },
  });
  if (error || !data.properties?.action_link) {
    throw new Error(`no se ha podido preparar su enlace de acceso: ${error?.message ?? "sin enlace"}`);
  }
  return data.properties.action_link;
}

async function preparar(evento: Evento, datos: DatosCorreo, para: Destinatario): Promise<DatosCorreo> {
  if (evento !== "acceso_dado" && evento !== "acceso_mentor" && evento !== "recuperar_contrasena") return datos;
  // Quien la olvidó ve «Elige tu nueva contraseña»; quien estrena cuenta, la de siempre
  const siguiente = evento === "recuperar_contrasena" ? "/cambiar-contrasena?recuperar=1" : "/cambiar-contrasena";
  return { ...datos, enlace: await enlaceDeAcceso(para.correo, siguiente), correo: para.correo };
}

/**
 * Lo que se adjunta al enviar y no se guarda con el correo: el PDF del NDA
 * aceptado, que se lee del que guardó la plataforma, y el del Acuerdo
 * firmado, que sale de la copia congelada. Así un reintento adjunta lo mismo.
 */
async function adjuntosDe(evento: Evento, datos: DatosCorreo): Promise<Adjunto[]> {
  if (evento === "acuerdo_firmado") {
    const acuerdo = datos.annex_id ? await pdfDelAcuerdo(clienteServicio(), String(datos.annex_id)) : null;
    if (!acuerdo) throw new Error("no se ha podido preparar el PDF del Acuerdo firmado");
    return [{ nombre: "Acuerdo firmado.pdf", tipo: "application/pdf", contenido: Buffer.from(acuerdo.pdf).toString("base64") }];
  }
  if (evento !== "nda_aceptado" || !datos.candidatura_id) return [];
  const servicio = clienteServicio();
  const { data: firma } = await servicio
    .from("nda_firmas")
    .select("candidatura_documentos(storage_path)")
    .eq("candidatura_id", String(datos.candidatura_id))
    .maybeSingle();
  const ruta = (firma?.candidatura_documentos as unknown as { storage_path: string } | null)?.storage_path;
  if (!ruta) throw new Error("todavía no está el PDF del NDA");
  const { data, error } = await servicio.storage.from("candidaturas").download(ruta);
  if (error || !data) throw new Error(`no se ha podido leer el PDF del NDA: ${error?.message ?? "vacío"}`);
  const contenido = Buffer.from(await data.arrayBuffer()).toString("base64");
  return [{ nombre: "NDA aceptado.pdf", tipo: "application/pdf", contenido }];
}

async function entregar(
  filaId: string,
  evento: Evento,
  datos: DatosCorreo,
  para: Destinatario,
  intentos: number,
): Promise<ResultadoCorreo> {
  const servicio = clienteServicio();
  /*
   * Antes que nada, el modo pruebas: un retenido no llega al proveedor, ni
   * siquiera se le prepara el enlace de acceso, que crearía uno de verdad.
   */
  if (seRetiene(para.correo, await leerModoPruebas())) {
    await servicio.from("correos").update({ estado: "retenido", error: MOTIVO_RETENIDO, intentos }).eq("id", filaId);
    return { id: filaId, estado: "retenido", error: MOTIVO_RETENIDO };
  }
  const quien = proveedor();
  if (!quien) {
    const error = "No hay proveedor de correo configurado.";
    await servicio.from("correos").update({ estado: "sin_enviar", error, intentos }).eq("id", filaId);
    return { id: filaId, estado: "sin_enviar", error };
  }
  try {
    const listos = await preparar(evento, datos, para);
    const escrito = escribirCorreo(evento, listos);
    const extra = await adjuntosDe(evento, datos);
    const c = extra.length ? { ...escrito, adjuntos: [...(escrito.adjuntos ?? []), ...extra] } : escrito;
    const { id } = await quien.enviar({ para: { correo: para.correo, nombre: para.nombre }, ...c });
    await servicio
      .from("correos")
      .update({
        estado: "enviado",
        proveedor: quien.nombre,
        proveedor_id: id,
        error: null,
        intentos,
        enviado_at: new Date().toISOString(),
      })
      .eq("id", filaId);
    return { id: filaId, estado: "enviado" };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    await servicio.from("correos").update({ estado: "sin_enviar", proveedor: quien.nombre, error, intentos }).eq("id", filaId);
    return { id: filaId, estado: "sin_enviar", error };
  }
}

export async function notificar(
  destinatario: Destinatario,
  evento: Evento,
  datos: DatosCorreo,
  contexto: Contexto = {},
): Promise<ResultadoCorreo> {
  try {
    const { asunto } = escribirCorreo(evento, { ...datos, enlace: datos.enlace ?? "" });
    const { data: fila, error } = await clienteServicio()
      .from("correos")
      .insert({
        evento,
        destinatario: destinatario.correo,
        destinatario_nombre: destinatario.nombre ?? null,
        profile_id: destinatario.profileId ?? null,
        candidatura_id: contexto.candidaturaId ?? null,
        company_id: contexto.companyId ?? null,
        asunto,
        datos,
        created_by: contexto.autor ?? null,
      })
      .select("id")
      .single();
    if (error || !fila) return { id: null, estado: "sin_enviar", error: error?.message ?? "no se pudo apuntar" };
    return await entregar(fila.id, evento, datos, destinatario, 1);
  } catch (e) {
    return { id: null, estado: "sin_enviar", error: e instanceof Error ? e.message : String(e) };
  }
}

/** Volver a intentar uno que quedó sin enviar. Quién puede, lo mira la acción */
export async function reintentar(id: string): Promise<ResultadoCorreo> {
  const { data: fila } = await clienteServicio().from("correos").select("*").eq("id", id).maybeSingle();
  if (!fila) return { id, estado: "sin_enviar", error: "Ese correo ya no está." };
  if (fila.estado === "enviado") return { id, estado: "enviado" };
  // Uno retenido no sale nunca, ni al quitar el modo pruebas: era de una prueba
  if (fila.estado === "retenido") return { id, estado: "retenido", error: MOTIVO_RETENIDO };
  return entregar(
    id,
    fila.evento as Evento,
    fila.datos as DatosCorreo,
    { correo: fila.destinatario, nombre: fila.destinatario_nombre, profileId: fila.profile_id },
    fila.intentos + 1,
  );
}

/** Si hay proveedor: Administración lo dice cuando no */
export function hayProveedor(): boolean {
  return proveedor() !== null;
}

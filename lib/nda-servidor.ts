import "server-only";
import { headers } from "next/headers";
import { generarPdfNda } from "@/lib/nda-pdf";
import { clienteServicio } from "@/lib/supabase/servicio";

/**
 * Lo que necesita aceptar el NDA y solo sabe el servidor. Vive
 * aquí y no en un fichero de acciones: exportado desde un `"use server"`
 * cualquiera podría llamarlo desde el navegador.
 */

/** De dónde viene la petición: la IP de verdad la pone el proxy delante */
export async function origen() {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    null;
  return { ip, ua: h.get("user-agent") };
}

/** El lugar de firma, que se fija en Programa; Málaga si no hay ninguno */
export async function lugarDelNda(): Promise<string> {
  const { data } = await clienteServicio()
    .from("platform_settings")
    .select("value")
    .eq("key", "nda_lugar")
    .maybeSingle();
  return typeof data?.value === "string" && data.value.trim() ? data.value.trim() : "Málaga";
}

/**
 * El PDF del NDA aceptado, con el registro de la aceptación, en el
 * expediente de la candidatura. Devuelve el problema, o nulo si se guardó.
 */
export async function guardarPdfAceptado(candidaturaId: string): Promise<string | null> {
  const servicio = clienteServicio();
  const [{ data: firma }, { data: c }] = await Promise.all([
    servicio.from("nda_firmas").select("*").eq("candidatura_id", candidaturaId).single(),
    servicio.from("candidaturas").select("nombre").eq("id", candidaturaId).single(),
  ]);
  if (!firma || !c || !firma.firmado_at) return "no se encuentra el NDA aceptado";
  const bytes = await generarPdfNda({
    candidatura: c.nombre,
    candidaturaId,
    texto: firma.texto_firmado ?? "",
    version: firma.texto_version ?? "",
    hash: firma.texto_hash ?? "",
    ella: {
      nombre: firma.firmante_nombre ?? "",
      correo: firma.firmante_correo,
      cuando: firma.firmado_at,
      ip: firma.firmado_ip,
      navegador: firma.firmado_ua,
    },
    identidad: (() => {
      const datos = (firma.datos ?? {}) as { documento?: string; denominacion?: string; nif?: string; es_sociedad?: boolean };
      return {
        documento: datos.documento || null,
        sociedad: datos.es_sociedad ? datos.denominacion || null : null,
        nif: datos.es_sociedad ? datos.nif || null : null,
      };
    })(),
    generado: new Date().toISOString(),
  });
  const ruta = `${candidaturaId}/${Date.now()}-NDA-aceptado.pdf`;
  const { error: falloSubida } = await servicio.storage
    .from("candidaturas")
    .upload(ruta, bytes, { contentType: "application/pdf" });
  if (falloSubida) return falloSubida.message;
  const { data: doc } = await servicio
    .from("candidatura_documentos")
    .insert({ candidatura_id: candidaturaId, nombre: "NDA aceptado.pdf", storage_path: ruta, mime: "application/pdf", bytes: bytes.length })
    .select("id")
    .single();
  if (!doc) {
    await servicio.storage.from("candidaturas").remove([ruta]);
    return "no se ha podido registrar en su expediente";
  }
  await servicio.rpc("apuntar_documento_nda", { p_candidatura: candidaturaId, p_documento: doc.id });
  return null;
}

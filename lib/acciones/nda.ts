"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { clienteServidor, personaActual } from "@/lib/supabase/servidor";
import { error, ok, traducirError, validar, type Resultado } from "@/lib/acciones/resultado";
import { guardarPdfAceptado } from "@/lib/nda-servidor";
import { faltanMarcas } from "@/lib/nda-formato";
import { erroresPlantilla } from "@/lib/nda-texto";

/**
 * El NDA por el lado de IWL: la plantilla, el lugar y el PDF. Aceptarlo es
 * de quien se presenta, y está en `presentarse.ts`.
 */

function refrescar(candidaturaId?: string) {
  revalidatePath("/candidatura");
  revalidatePath("/cartera", "layout");
  if (candidaturaId) revalidatePath(`/embudo/${candidaturaId}`);
}


// -----------------------------------------------------------------------------
// La plantilla
// -----------------------------------------------------------------------------

const esquemaPlantilla = z.object({
  texto: z
    .string()
    .trim()
    .min(200, "Eso es demasiado corto para un NDA. Pega el texto entero de la plantilla validada.")
    // Un marcador desconocido no deja guardar: la base lo comprueba también
    .superRefine((texto, ctx) => {
      // Sin marcas, el PDF sale en un bloque corrido: se dice antes de guardar
      const sinMarcas = faltanMarcas(texto);
      if (sinMarcas) return ctx.addIssue({ code: "custom", message: sinMarcas });
      const errores = erroresPlantilla(texto);
      if (errores.length) ctx.addIssue({ code: "custom", message: `${errores.join(". ")}.` });
    }),
});

/**
 * Guardar el texto crea una versión nueva; ninguna se edita. Las firmas
 * hechas apuntan a la versión que vieron, con su hash.
 */
export async function guardarPlantillaNda(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(esquemaPlantilla, formData);
  if (fallo) return fallo;

  const supabase = await clienteServidor();
  const { data: vigente } = await supabase
    .from("nda_plantillas")
    .select("texto")
    .is("candidatura_id", null)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (vigente?.texto.trim() === datos.texto) {
    return error("Es el mismo texto que la versión vigente. No hace falta otra.");
  }

  const { data, error: falloBase } = await supabase
    .from("nda_plantillas")
    .insert({ texto: datos.texto, version: 0, hash: "" })
    .select("version")
    .single();

  if (falloBase) {
    if (falloBase.code === "42501") return error("La plantilla del NDA la cambia la dirección de IWL.");
    return traducirError(falloBase);
  }

  refrescar();
  return ok(`Guardada como versión ${data.version}. Quien se presente desde ahora aceptará este texto.`);
}

// -----------------------------------------------------------------------------
// El PDF, si no se generó al aceptarlo
// -----------------------------------------------------------------------------

/**
 * Se genera solo al aceptar el NDA. Si aquello falló, lo aceptado vale
 * igual, pero sin PDF no hay nada que abrir ni que adjuntar a su correo.
 * El PDF lo guarda la clave de servicio, así que quién puede se mira aquí.
 */
export async function regenerarPdfNda(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(z.object({ candidatura_id: z.string().uuid() }), formData);
  if (fallo) return fallo;

  const persona = await personaActual();
  if (!persona) return error("Tu sesión ha caducado. Vuelve a entrar.");
  if (persona.role !== "admin_iwl") return error("El PDF del NDA lo genera una persona de dirección.");

  const problema = await guardarPdfAceptado(datos.candidatura_id);
  refrescar(datos.candidatura_id);
  return problema ? error(`El PDF no se ha podido generar: ${problema}.`) : ok();
}

// -----------------------------------------------------------------------------
// Abrir el PDF: quien pueda verlo lo dice RLS del almacenamiento
// -----------------------------------------------------------------------------

export async function abrirNda(formData: FormData): Promise<Resultado & { url?: string }> {
  const { datos, fallo } = validar(z.object({ candidatura_id: z.string().uuid() }), formData);
  if (fallo) return fallo;

  const supabase = await clienteServidor();
  const { data: firma } = await supabase
    .from("nda_firmas")
    .select("documento_id, evidencia_url, candidatura_documentos(storage_path)")
    .eq("candidatura_id", datos.candidatura_id)
    .maybeSingle();
  if (!firma) return error("No hay NDA firmado todavía.");

  const ruta = (firma.candidatura_documentos as unknown as { storage_path: string } | null)?.storage_path;
  if (!ruta) {
    return firma.evidencia_url
      ? { ok: true, url: firma.evidencia_url }
      : error("El PDF todavía no está generado.");
  }

  const { data, error: falloFirma } = await supabase.storage.from("candidaturas").createSignedUrl(ruta, 300);
  if (falloFirma || !data) return error("No se ha podido abrir el NDA.");
  return { ok: true, url: data.signedUrl };
}

/** El lugar de firma, el marcador {{lugar}}. Solo dirección, por la política de ajustes */
export async function guardarLugarNda(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z.object({ lugar: z.string().trim().min(2, "¿Dónde se firma? Por ejemplo, Málaga.") }),
    formData,
  );
  if (fallo) return fallo;

  const supabase = await clienteServidor();
  const { data, error: falloBase } = await supabase
    .from("platform_settings")
    .update({ value: datos.lugar })
    .eq("key", "nda_lugar")
    .select("key");
  if (falloBase) return traducirError(falloBase);
  if (!data?.length) return error("El lugar del NDA lo fija la dirección de IWL.");
  revalidatePath("/admin/programa");
  return ok(`Guardado. Los NDA que se firmen desde ahora dirán «${datos.lugar}».`);
}

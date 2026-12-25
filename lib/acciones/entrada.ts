"use server";

import { ORDEN_ESTADIOS } from "@/lib/estadios";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { clienteServidor, esIwl, personaActual } from "@/lib/supabase/servidor";
import { error, numeroEscritoAMano, ok, traducirError, validar, type Resultado } from "@/lib/acciones/resultado";
import { enviarDescarte } from "@/lib/avisar-candidata";
import { problemaMensaje } from "@/lib/comite";
import { camposSocietarios, exigir, paraGuardar } from "@/lib/societario";

/**
 * La preseleccionada: la situación que dice ella, la confirmación de IWL y
 * descartarla.
 *
 * Las tres van con la sesión. Quién puede cada una lo dice la base: el
 * guardián de gobierno deja a la fundadora decir la situación una sola vez,
 * y descartar es de dirección (`descartar_preseleccionada`).
 *
 * Ninguna devuelve mensaje: cada formulario vive en una condición que su
 * propio éxito vuelve falsa —sin decir, sin confirmar, sin descartar—, así
 * que el acuse es la pantalla cambiada.
 */

function refrescar() {
  revalidatePath("/proyecto", "layout");
  revalidatePath("/cartera", "layout");
  revalidatePath("/embudo", "layout");
}

const uuid = z.string().uuid();

const esquemaSituacion = z
  .object({ company_id: uuid })
  .merge(camposSocietarios)
  .superRefine((d, ctx) => exigir(d, ctx));

export async function decirSituacion(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(esquemaSituacion, formData);
  if (fallo) return fallo;

  const supabase = await clienteServidor();
  const { data, error: falloBase } = await supabase
    .from("companies")
    .update(paraGuardar(datos))
    .eq("id", datos.company_id)
    .select("id");

  if (falloBase) return traducirError(falloBase);
  if (!data?.length) return error("No se ha guardado: esta compañía no está a tu alcance.");

  refrescar();
  return ok();
}

export async function confirmarSituacion(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(z.object({ company_id: uuid }), formData);
  if (fallo) return fallo;

  const persona = await personaActual();
  if (!persona) return error("Tu sesión ha caducado. Vuelve a entrar.");
  if (!esIwl(persona.role)) return error("La situación la confirma el equipo de IWL.");

  const supabase = await clienteServidor();
  const { data, error: falloBase } = await supabase
    .from("companies")
    .update({ situacion_confirmada_at: new Date().toISOString(), situacion_confirmada_por: persona.id })
    .eq("id", datos.company_id)
    .not("situacion_societaria", "is", null)
    .select("id");

  if (falloBase) return traducirError(falloBase);
  if (!data?.length) return error("Todavía no hay situación que confirmar: primero tiene que decirla ella, o ponerla tú.");

  refrescar();
  return ok();
}

/**
 * Descartar a una preseleccionada (REVISION, 23 dic): solo dirección, con
 * motivo y mensaje para ella. La base archiva su compañía —con lo que ella
 * pierde el acceso y sale de las listas—, la deja en el Embudo como
 * descartada en el paso en que estaba, y le conserva la descarga del NDA.
 *
 * El mensaje sale solo al confirmar (REVISION, 24 dic): se ha visto en la
 * vista previa del formulario. Si el correo no sale, queda en «Correos»
 * para reintentarlo y el descarte no falla. Esta acción devuelve sin mensaje: el
 * formulario vive en una ficha que su éxito cambia entera.
 */
const esquemaDescarte = z.object({
  candidatura_id: uuid,
  motivo: z.string().trim().min(10, "Escribe el motivo: queda en su ficha y es lo que se lee después."),
  mensaje: z.string().trim(),
}).superRefine((d, ctx) => {
  const hueco = problemaMensaje(d.mensaje);
  if (hueco) ctx.addIssue({ code: "custom", path: ["mensaje"], message: hueco });
});

export async function descartarPreseleccionada(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(esquemaDescarte, formData);
  if (fallo) return fallo;

  const persona = await personaActual();
  if (!persona) return error("Tu sesión ha caducado. Vuelve a entrar.");
  if (persona.role !== "admin_iwl") return error("A una preseleccionada solo la descarta dirección.");

  const supabase = await clienteServidor();
  const { error: falloBase } = await supabase.rpc("descartar_preseleccionada", {
    p_candidatura: datos.candidatura_id,
    p_motivo: datos.motivo,
    p_mensaje: datos.mensaje,
  });
  if (falloBase) return traducirError(falloBase);
  await enviarDescarte(datos.candidatura_id, datos.mensaje, persona.id);

  refrescar();
  revalidatePath(`/embudo/${datos.candidatura_id}`);
  return ok();
}

// -----------------------------------------------------------------------------
// Ajustes de Programa: el tope de la entrada en Construcción y la horquilla
// -----------------------------------------------------------------------------

/** Solo dirección: la política de ajustes no deja escribir a nadie más */
async function guardarAjuste(clave: string, valor: unknown, mensaje: string): Promise<Resultado> {
  const supabase = await clienteServidor();
  const { data, error: falloBase } = await supabase
    .from("platform_settings")
    .update({ value: valor as never })
    .eq("key", clave)
    .select("key");
  if (falloBase) return traducirError(falloBase);
  if (!data?.length) return error("Los ajustes de Programa los fija la dirección de IWL.");
  revalidatePath("/admin/programa");
  revalidatePath("/cartera", "layout");
  return ok(mensaje);
}

export async function guardarTopeEntrada(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z.object({ dias: z.coerce.number().int("Días enteros.").min(1, "Al menos un día.").max(180, "Como mucho 180 días.") }),
    formData,
  );
  if (fallo) return fallo;
  return guardarAjuste(
    "entrada_tope_diagnostico_dias",
    datos.dias,
    `Guardado. Una preseleccionada en idea avisará a los ${datos.dias} días sin Acuerdo, y estará vencida a la semana.`,
  );
}

/** Cuándo se pregunta si una reunida va a comité o se descarta */
export async function guardarPlazosSinActa(formData: FormData): Promise<Resultado> {
  const dias = z.coerce.number().int("Días enteros.").min(1, "Al menos un día.").max(180, "Como mucho 180 días.");
  const { datos, fallo } = validar(
    z
      .object({ atencion_dias: dias, vencido_dias: dias })
      .refine((d) => d.vencido_dias > d.atencion_dias, {
        path: ["vencido_dias"],
        message: "Vencido tiene que ser después de atención.",
      }),
    formData,
  );
  if (fallo) return fallo;
  return guardarAjuste(
    "reunion_sin_acta_dias",
    datos,
    `Guardado. Se pregunta a los ${datos.atencion_dias} días de la reunión, y estará vencido a los ${datos.vencido_dias}.`,
  );
}

/**
 * El avance del mes (REVISION, 20 nov): desde qué día se le pide el de ese
 * mes, y qué día del mes siguiente vence. Hasta el 28, que todos los meses
 * lo tienen.
 */
export async function guardarDiasAvance(formData: FormData): Promise<Resultado> {
  const dia = (falta: string) => z.coerce.number().int("Un día del mes, en número.").min(1, falta).max(28, "Como mucho el 28, que lo tienen todos los meses.");
  const { datos, fallo } = validar(
    z.object({ aviso: dia("Del 1 al 28."), limite: dia("Del 1 al 28.") }),
    formData,
  );
  if (fallo) return fallo;
  const primero = await guardarAjuste("avance_mes_dia_aviso", { dia: datos.aviso }, "");
  if (!primero.ok) return primero;
  return guardarAjuste(
    "update_mensual_dia_limite",
    { dia: datos.limite },
    `Guardado. Desde el día ${datos.aviso} se le pide el avance del mes; vence el ${datos.limite} del mes siguiente.`,
  );
}

/** La tarifa con que se valoran las horas del Anexo. Vacía, el valor va a mano */
export async function guardarTarifaAnexo(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z.object({ euros_hora: numeroEscritoAMano(0.01, 10_000, "Escribe los euros por hora en número, o déjalo vacío.") }),
    formData,
  );
  if (fallo) return fallo;
  return guardarAjuste(
    "anexo_tarifa_hora",
    { euros_hora: datos.euros_hora },
    datos.euros_hora === null
      ? "Guardado. Sin tarifa, el valor de las horas del Anexo se escribe a mano."
      : "Guardada. Los Anexos en borrador valoran sus horas con ella al guardarlos; los propuestos y firmados no cambian.",
  );
}

const porcentaje = z
  .union([z.string(), z.null()])
  .optional()
  .transform((v, ctx) => {
    const t = (v ?? "").replace("%", "").replace(",", ".").trim();
    if (!t) return null;
    const n = Number(t);
    if (!Number.isFinite(n) || n < 0 || n > 100) {
      ctx.addIssue({ code: "custom", message: "Un porcentaje entre 0 y 100." });
      return null;
    }
    return n;
  });

export async function guardarHorquilla(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z
      .object(Object.fromEntries(ORDEN_ESTADIOS.flatMap((e) => [[`${e}_min`, porcentaje], [`${e}_max`, porcentaje]])))
      .superRefine((d, ctx) => {
        for (const e of ORDEN_ESTADIOS) {
          const min = d[`${e}_min`] as number | null;
          const max = d[`${e}_max`] as number | null;
          if (min !== null && max !== null && min > max) {
            ctx.addIssue({ code: "custom", path: [`${e}_max`], message: "El máximo no puede ser menor que el mínimo." });
          }
        }
      }),
    formData,
  );
  if (fallo) return fallo;
  return guardarAjuste(
    "equity_horquilla",
    Object.fromEntries(
      ORDEN_ESTADIOS.map((e) => [e, { min: datos[`${e}_min`] as number | null, max: datos[`${e}_max`] as number | null }]),
    ),
    "Guardada. Al proponer un Anexo se enseña como referencia, y salirse pide el motivo.",
  );
}

/**
 * Cambiar el mentor principal desde la ficha de la preseleccionada
 * (REVISION, 23 nov): enseña el actual con un «Cambiar». Es de dirección,
 * y lo dice la base (`cambiar_mentor_principal`).
 */
export async function cambiarMentorPrincipal(formData: FormData): Promise<Resultado> {
  const { datos, fallo } = validar(
    z.object({ company_id: uuid, mentor_id: z.string().uuid({ message: "Elige quién." }) }),
    formData,
  );
  if (fallo) return fallo;
  if (!(await personaActual())) return error("Tu sesión ha caducado. Vuelve a entrar.");
  const supabase = await clienteServidor();
  const { error: falloBase } = await supabase.rpc("cambiar_mentor_principal", {
    p_company: datos.company_id,
    p_mentor: datos.mentor_id,
  });
  if (falloBase) return traducirError(falloBase);
  refrescar();
  return ok();
}

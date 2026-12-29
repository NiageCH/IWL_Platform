import { diaYHora } from "@/lib/utils";

/**
 * Cómo quedó el acceso de una fundadora, dicho siempre igual (REVISION, 28
 * dic): en su ficha, en el bloque del Acuerdo y en el alta paso a paso.
 *
 * Sale del último correo de acceso, no de lo que contestó el botón: el
 * mensaje de una acción se va con la pantalla, y Luciana se quedó sin saber
 * si el correo había salido. Cálculo puro, para probarlo solo.
 */

export type EstadoEnvio = "pendiente" | "enviado" | "sin_enviar" | "retenido";

export interface EnvioAcceso {
  estado: EstadoEnvio;
  cuando: string;
  correo: string;
  error?: string | null;
}

/**
 * «Acceso enviado» solo si salió: de un retenido o de uno que falló, decir
 * «enviado» y corregirlo en la misma línea es justo la confusión que había.
 */
export function fraseEnvio(e: EnvioAcceso): string {
  return e.estado === "enviado"
    ? `Acceso enviado el ${diaYHora(e.cuando)} a ${e.correo}`
    : `Acceso del ${diaYHora(e.cuando)} para ${e.correo}`;
}

export function rotuloEnvio(e: Pick<EnvioAcceso, "estado" | "error">): string {
  if (e.estado === "enviado") return "Enviado";
  if (e.estado === "retenido") return "Retenido por el modo pruebas";
  if (e.estado === "sin_enviar") return `No ha salido: ${(e.error ?? "sin motivo apuntado").replace(/\.$/, "")}`;
  return "Enviándose";
}

/** Con cuenta y sin ningún correo de acceso: no le ha llegado nada */
export const SIN_CORREO = "No consta ningún correo con su acceso: vuelve a enviárselo";

export interface CuentaAcceso {
  creada: string | null;
  primerAcceso: string | null;
  contrasenaCambiada: string | null;
}

/** Si tiene cuenta, si ya entró y si cambió la contraseña */
export function fraseCuenta(c: CuentaAcceso | null): string {
  if (!c) return "Todavía no tiene cuenta.";
  const partes = [c.creada ? `Tiene cuenta desde el ${diaYHora(c.creada)}` : "Tiene cuenta"];
  partes.push(c.primerAcceso ? `entró por primera vez el ${diaYHora(c.primerAcceso)}` : "todavía no ha entrado");
  partes.push(
    c.contrasenaCambiada ? `eligió su contraseña el ${diaYHora(c.contrasenaCambiada)}` : "no ha elegido su contraseña",
  );
  return `${partes.join(" · ")}.`;
}

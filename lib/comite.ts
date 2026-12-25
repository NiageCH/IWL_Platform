/**
 * El acta de comité: el estadio que confirma, el mensaje de un descarte y lo
 * que firman sus miembros. El PDF, en `lib/acta-pdf.ts`.
 *
 * Hay dos comités (REVISION, 23 dic). El de preselección decide si sigue
 * —preseleccionada, descartada o aplazada— y crea su ficha. El de
 * selección mira su due diligence y decide si entra: con «entra» se le
 * propone el Acuerdo; con «no entra», queda descartada.
 *
 * Cálculo puro: sin base de datos, para usarlo igual en el formulario, en
 * la acción y en el PDF, y probarlo solo.
 */

import type { Estadio } from "@/lib/estadios";

export type TipoActa = "preseleccion" | "seleccion";

export type DecisionPreseleccion = "preseleccionada" | "descartada" | "aplazada";
export type DecisionSeleccion = "entra" | "no_entra";
export type Decision = DecisionPreseleccion | DecisionSeleccion;

export const DECISIONES_PRESELECCION: Record<DecisionPreseleccion, string> = {
  preseleccionada: "Preseleccionada",
  descartada: "Descartada",
  aplazada: "Aplazada",
};

export const DECISIONES_SELECCION: Record<DecisionSeleccion, string> = {
  entra: "Entra",
  no_entra: "No entra",
};

export const DECISIONES: Record<Decision, string> = { ...DECISIONES_PRESELECCION, ...DECISIONES_SELECCION };

export const COMITES: Record<TipoActa, string> = {
  preseleccion: "Comité de preselección",
  seleccion: "Comité de selección",
};

/**
 * Lo que falta para el comité de selección, como lo dice la advertencia:
 * en idea, el diagnóstico; en el resto, documentos del due diligence.
 */
export function textoFaltan(n: number, diagnostico: boolean): string {
  if (diagnostico) return n === 1 ? "Falta 1 punto del diagnóstico sin revisar" : `Faltan ${n} puntos del diagnóstico sin revisar`;
  return n === 1 ? "Falta 1 documento sin validar" : `Faltan ${n} documentos sin validar`;
}

/**
 * El mensaje de un descarte, en la voz de IWL: claro, con el motivo si es
 * objetivo, y diciendo si se puede volver a presentar. Es un borrador: se
 * edita en el acta antes de firmarla.
 */
export function mensajeDescarte(contacto: string, startup: string, puedeVolver: boolean): string {
  const pila = contacto.split(" ")[0] || contacto;
  return (
    `Hola, ${pila}:\n\n` +
    `Gracias por presentar ${startup} a Inception Woman Lab y por el tiempo que nos habéis dedicado. ` +
    `El comité lo ha valorado con atención y esta vez no seguimos adelante.\n\n` +
    `[El motivo, si es objetivo y ayuda.]\n\n` +
    (puedeVolver
      ? "Podéis volver a presentaros en una próxima convocatoria, y nos encantará ver cómo ha avanzado el proyecto.\n\n"
      : "") +
    `Un saludo,\nEquipo de Inception Woman Lab`
  );
}

/**
 * El mensaje sale solo al confirmar o al cerrarse el acta (REVISION, 24
 * dic), así que nadie lo relee después: un hueco sin rellenar llegaría tal
 * cual. `null` si se puede mandar.
 */
export function problemaMensaje(mensaje: string | null | undefined): string | null {
  const m = (mensaje ?? "").trim();
  if (m.length < 10) return "Hace falta el mensaje para ella: le llega por correo.";
  if (/\[[^\]]*\]/.test(m)) return "Queda un hueco entre corchetes: escribe el motivo o quita esa línea.";
  return null;
}

/**
 * Lo firmado de un acta: los campos que su guardián congela desde la primera
 * firma (`guard_acta_firmada`) y quién forma el comité, por su id —un nombre
 * puede cambiar, una persona no—. El mensaje de un descarte no entra: es
 * comunicación, no deliberación, y no va en el acta.
 *
 * El hash del acta es el SHA-256 de este texto. Se guarda al cerrarla, y al
 * regenerar su PDF se vuelve a calcular y tiene que coincidir.
 */
export interface ContenidoActa {
  /** Sin tipo, preselección: es lo que eran todas las actas hasta el 24 dic */
  tipo?: TipoActa;
  actaId: string;
  candidaturaId: string;
  fecha: string;
  resumen: string;
  decision: Decision;
  /** El que confirma o fija el comité */
  estadio: Estadio | null;
  /** El que declaró ella */
  estadioPropuesto: Estadio | null;
  estadioMotivo: string | null;
  motivo: string | null;
  revisionOn: string | null;
  puedeVolver: boolean | null;
  miembros: string[];
  /** Solo selección: lo que faltaba al convocarlo, y por qué se celebró igual */
  faltaban?: number | null;
  advertenciaMotivo?: string | null;
}

/**
 * El texto de preselección no se toca, ni su cabecera, que dice «comité de
 * selección» porque era el único que había: cambiar una letra deja sin
 * comprobar el hash de cada acta firmada antes. El de selección lleva su
 * propia cabecera y lo que faltaba.
 */
export function contenidoActa(c: ContenidoActa): string {
  if (c.tipo === "seleccion") {
    return [
      "Acta del comité de selección · due diligence",
      `Acta: ${c.actaId}`,
      `Candidatura: ${c.candidaturaId}`,
      `Fecha: ${c.fecha}`,
      `Decisión: ${c.decision}`,
      `Motivo: ${c.motivo ?? ""}`,
      `Faltaban sin validar al convocarlo: ${c.faltaban ?? 0}`,
      `Por qué se celebró igual: ${c.advertenciaMotivo ?? ""}`,
      `Miembros: ${[...c.miembros].sort().join(", ")}`,
      "Resumen:",
      c.resumen,
    ].join("\n");
  }
  return [
    "Acta del comité de selección",
    `Acta: ${c.actaId}`,
    `Candidatura: ${c.candidaturaId}`,
    `Fecha: ${c.fecha}`,
    `Decisión: ${c.decision}`,
    `Estadio: ${c.estadio ?? ""}`,
    `Estadio declarado: ${c.estadioPropuesto ?? ""}`,
    `Motivo del cambio de estadio: ${c.estadioMotivo ?? ""}`,
    `Motivo: ${c.motivo ?? ""}`,
    `Revisión: ${c.revisionOn ?? ""}`,
    `Puede volver a presentarse: ${c.puedeVolver === null ? "" : c.puedeVolver ? "sí" : "no"}`,
    `Miembros: ${[...c.miembros].sort().join(", ")}`,
    "Resumen:",
    c.resumen,
  ].join("\n");
}

/** Una fecha `AAAA-MM-DD` como se lee: `DD/MM/AAAA` */
export function fechaActa(iso: string): string {
  return iso.split("-").reverse().join("/");
}

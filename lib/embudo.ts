import type { Database } from "@/lib/supabase/database.types";

export type EstadoCandidatura =
  Database["public"]["Enums"]["estado_candidatura"];

/**
 * Los pasos del embudo, en orden y con lo que significan.
 *
 * Vive aquí y no en cada pantalla porque el orden es el dato: sin él no hay
 * «cuántas van por delante de comité» ni se puede dibujar un embudo. Y la
 * descripción es lo que convierte una lista de palabras en un proceso que se
 * entiende sin que nadie lo explique.
 */
export const PASOS = [
  {
    /*
     * Ha aceptado el NDA y todavía no ha enviado la candidatura. No es una
     * candidatura todavía: no va en el recorrido ni en los totales, sino en
     * una línea aparte (REVISION, 23 dic). Se llamaba «NDA aceptado», y
     * como primera casilla del recorrido se leía «cuántas han aceptado el
     * NDA»: una en revisión, que lo aceptó, no contaba ahí.
     */
    codigo: "borrador",
    nombre: "Sin enviar",
    descripcion: "Ha aceptado el NDA y todavía no ha enviado la candidatura.",
    siguiente: "Que envíe la candidatura",
  },
  {
    codigo: "presentada",
    nombre: "Presentada",
    descripcion: "Ha enviado la candidatura y ha pasado por el filtro. Nadie la ha mirado todavía.",
    siguiente: "Revisar lo que ha mandado",
  },
  {
    codigo: "en_revision",
    nombre: "En revisión",
    descripcion: "IWL está mirando su material para situarla.",
    siguiente: "Convocar la reunión",
  },
  {
    codigo: "reunion",
    nombre: "Reunión",
    descripcion: "Toca hablar con ella, o ya se ha hablado.",
    siguiente: "Llevarla a comité",
  },
  {
    codigo: "comite",
    nombre: "Comité de preselección",
    descripcion: "Va al comité de preselección con su informe.",
    siguiente: "Decidir si se preselecciona",
  },
  {
    /*
     * Desde el 24 dic es un sitio donde se está: la compañía ya existe —el
     * due diligence y la hoja de ruta la necesitan—, ella tiene cuenta y
     * carga lo que se le pide. No está en la Cartera ni cuenta en ninguna
     * cifra hasta que firma. Antes era «En entrada».
     */
    codigo: "preseleccionada",
    nombre: "Preseleccionada",
    descripcion: "Tiene cuenta y hace su due diligence (en idea, el diagnóstico). Todavía no es compañía de la cohorte.",
    siguiente: "Convocar el comité de selección",
  },
  {
    codigo: "comite_seleccion",
    nombre: "Comité de selección",
    descripcion: "Con su due diligence revisado, el comité decide si entra.",
    siguiente: "Firmar el acta del comité de selección",
  },
  {
    /*
     * Del proceso de antes del 22 nov: el NDA después de la preselección.
     * Fuera del recorrido y de «Moverla a» (REVISION, 23 dic): no se lleva a
     * nadie aquí. El valor sigue en la base para las que pudieran quedar.
     */
    codigo: "nda",
    nombre: "NDA enviado (proceso anterior)",
    descripcion: "Del proceso anterior: tiene cuenta y el NDA delante. Faltan las firmas.",
    siguiente: "Firmar el NDA las dos partes",
  },
  {
    /*
     * Del proceso de antes del 24 dic: la preseleccionada con compañía se
     * llamaba «En entrada». La migración `20261224110000_dos_comites.sql`
     * las pasó todas a «Preseleccionada»; el valor queda en la base para lo
     * que cuente la historia.
     */
    codigo: "entrada",
    nombre: "En entrada (proceso anterior)",
    descripcion: "Del proceso anterior: lo que hoy es Preseleccionada.",
    siguiente: null,
  },
  {
    codigo: "acuerdo",
    nombre: "Propuesta de Acuerdo",
    descripcion: "El comité de selección ha dicho que entra. Dirección le propone el Acuerdo, el Anexo y la hoja de ruta; ella la comenta y la acepta.",
    siguiente: "Firmar el Acuerdo",
  },
  {
    codigo: "firmada",
    nombre: "Seleccionada",
    descripcion: "Han firmado las dos partes. Es compañía de la cohorte y está en la Cartera.",
    siguiente: null,
  },
  {
    codigo: "descartada",
    nombre: "Descartada",
    descripcion: "Fuera del proceso, con su motivo.",
    siguiente: null,
  },
] as const satisfies ReadonlyArray<{
  codigo: EstadoCandidatura;
  nombre: string;
  descripcion: string;
  siguiente: string | null;
}>;

/**
 * El recorrido del Embudo, de la primera casilla a la última (REVISION,
 * 23 dic, el proceso de dos comités): Presentada → En revisión → Reunión →
 * Comité de preselección → Preseleccionada → Comité de selección →
 * Propuesta de Acuerdo → Seleccionada. Descartada va aparte, con el paso
 * en que se cayó.
 *
 * El NDA no es un paso: todas lo tienen aceptado, porque sin él no hay
 * candidatura, y va como dato en cada fila. «NDA enviado» y «En entrada»
 * son del proceso anterior.
 */
const CODIGOS_RECORRIDO = [
  "presentada",
  "en_revision",
  "reunion",
  "comite",
  "preseleccionada",
  "comite_seleccion",
  "acuerdo",
  "firmada",
] as const satisfies ReadonlyArray<EstadoCandidatura>;

export const RECORRIDO = CODIGOS_RECORRIDO.map((c) => PASOS.find((p) => p.codigo === c)!);

/** Los del recorrido sin el final: por dónde va una abierta */
export const PASOS_ABIERTOS = RECORRIDO.filter((p) => p.codigo !== "firmada");

/**
 * Los pasos con compañía: desde la preselección hasta la firma. Ahí ya no
 * se mueve a mano —lo mueven las actas y el Acuerdo—, y descartar es de
 * dirección, con motivo y mensaje (`descartar_preseleccionada`).
 */
export const PASOS_CON_COMPANIA = ["preseleccionada", "comite_seleccion", "acuerdo"] as const satisfies ReadonlyArray<EstadoCandidatura>;

export function conCompania(codigo: EstadoCandidatura): boolean {
  return (PASOS_CON_COMPANIA as readonly EstadoCandidatura[]).includes(codigo);
}

/**
 * Entre los que dirección corrige un paso equivocado: los de antes de la
 * preselección. Los demás los dan las actas y las firmas (`corregir_paso`).
 */
export const PASOS_CORREGIBLES = PASOS_ABIERTOS.filter((p) => !conCompania(p.codigo));

/**
 * Los pasos en que una puede estar aunque no formen el recorrido. El Embudo
 * las enseña en una línea aparte, debajo, para que no desaparezcan.
 */
export const FUERA_DEL_RECORRIDO = ["nda", "entrada"] as const satisfies ReadonlyArray<EstadoCandidatura>;

/** Desde dónde se puede haber caído una descartada: todo menos los finales */
export const PASOS_DE_DESCARTE = PASOS.filter(
  (p) => p.codigo !== "firmada" && p.codigo !== "descartada",
);

const POR_CODIGO = new Map(PASOS.map((p) => [p.codigo, p]));

export function paso(codigo: EstadoCandidatura) {
  return POR_CODIGO.get(codigo) ?? PASOS[0];
}

export function nombrePaso(codigo: EstadoCandidatura) {
  return paso(codigo).nombre;
}

/**
 * Qué hace que pase al siguiente (REVISION, 25 dic): el paso cambia con la
 * acción que lo cumple, no con un botón de «Pasar a». La ficha lo dice, con
 * el botón que lleva a esa acción.
 */
const AVANCE: Partial<Record<EstadoCandidatura, { texto: string; ancla?: string; verbo?: string }>> = {
  presentada: { texto: "Pasa a En revisión sola, al abrir su ficha o un adjunto." },
  en_revision: {
    texto: "Pasa a Reunión sola, al proponerle la primera.",
    ancla: "reunion",
    verbo: "Proponer una reunión",
  },
  reunion: {
    texto: "Pasa a Comité de preselección sola, al guardar su acta.",
    ancla: "comite",
    verbo: "Redactar el acta",
  },
  comite: {
    texto: "El acta decide cuando la firman todos: si queda preseleccionada, se crea su cuenta y le llega el correo; si queda descartada, le llega el mensaje.",
    ancla: "comite",
    verbo: "Ver el comité",
  },
  preseleccionada: {
    texto: "Pasa a Comité de selección sola, al guardar su acta.",
    ancla: "comite",
    verbo: "Ver el comité",
  },
  comite_seleccion: {
    texto: "El acta decide cuando la firman todos: si entra, pasa a Propuesta de Acuerdo; si no, le llega el mensaje.",
    ancla: "comite",
    verbo: "Ver el comité",
  },
  acuerdo: { texto: "Pasa a Seleccionada sola, cuando firman el Acuerdo las dos partes." },
};

export function avanceDe(codigo: EstadoCandidatura) {
  return AVANCE[codigo] ?? null;
}

/**
 * Días desde la última reunión, anotada y sin acta, a partir de los que se
 * pregunta si va a comité o se descarta. Se fijan en Administración →
 * Programa (`reunion_sin_acta_dias`); estos son los de partida, los que
 * aprobó Rodrigo el 25 dic.
 */
export interface PlazosSinActa {
  atencion: number;
  vencido: number;
}

export const PLAZOS_SIN_ACTA: PlazosSinActa = { atencion: 7, vencido: 14 };

/** Los plazos del ajuste. Lo que falte o no sea un número, el de partida */
export function plazosSinActa(valor: unknown): PlazosSinActa {
  const v = (valor ?? {}) as { atencion_dias?: unknown; vencido_dias?: unknown };
  const dias = (x: unknown, partida: number) => (typeof x === "number" && x > 0 ? x : partida);
  return {
    atencion: dias(v.atencion_dias, PLAZOS_SIN_ACTA.atencion),
    vencido: dias(v.vencido_dias, PLAZOS_SIN_ACTA.vencido),
  };
}

export function estadoSinActa(dias: number, plazos: PlazosSinActa): "atencion" | "vencido" | null {
  if (dias >= plazos.vencido) return "vencido";
  return dias >= plazos.atencion ? "atencion" : null;
}

/**
 * El tono del paso, para su pastilla.
 *
 * Acompaña al nombre, nunca lo sustituye: la pastilla lleva su palabra
 * dentro, así que quien no distinga el tono lee lo mismo.
 */
export function tonoPaso(codigo: EstadoCandidatura): string {
  if (codigo === "firmada") return "[--tono:var(--color-bien)]";
  if (codigo === "descartada") return "[--tono:var(--color-metadato)]";
  if (codigo === "acuerdo" || codigo === "entrada" || codigo === "nda") {
    return "[--tono:var(--color-acento-texto)]";
  }
  if (codigo === "preseleccionada") return "[--tono:var(--color-menta)]";
  if (codigo === "comite" || codigo === "comite_seleccion") return "[--tono:var(--color-durazno)]";
  return "[--tono:var(--color-cielo)]";
}

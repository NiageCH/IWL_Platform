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
    nombre: "Comité",
    descripcion: "Va a comité con su informe.",
    siguiente: "Decidir si se preselecciona",
  },
  {
    codigo: "preseleccionada",
    nombre: "Preseleccionada",
    /*
     * Con el NDA al principio, el acta del comité la pasa sola a entrada:
     * aquí no se queda nadie por el camino normal, y por eso no está en el
     * recorrido. Si alguna está, el Embudo la saca en una línea aparte.
     */
    descripcion: "El comité ha dicho que sí y todavía no es compañía. La compañía nace al firmarse el acta del comité.",
    siguiente: "Firmar el acta del comité",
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
     * Antes «diligencia»: el due diligence de la candidata. Desde el 22 nov
     * la compañía nace al preseleccionarla, y la entrada es el diagnóstico
     * en idea o el due diligence en los demás estadios.
     */
    codigo: "entrada",
    nombre: "En entrada",
    descripcion: "Ya es compañía. Diagnóstico en idea; due diligence en el resto.",
    siguiente: "Decidir la incorporación",
  },
  {
    codigo: "acuerdo",
    nombre: "Acuerdo propuesto",
    descripcion: "Hay documento sobre la mesa, con aportación y equity.",
    siguiente: "Firmar",
  },
  {
    codigo: "firmada",
    nombre: "Firmada",
    descripcion: "Dentro del programa. Ya es una compañía de la cartera.",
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
 * 23 dic): Presentada → En revisión → Reunión → Comité → En entrada →
 * Acuerdo propuesto → Firmada. Descartada va aparte.
 *
 * El NDA no es un paso: todas lo tienen aceptado, porque sin él no hay
 * candidatura, y va como dato en cada fila. Preseleccionada y «NDA
 * enviado» no son sitios donde se quede nadie.
 */
const CODIGOS_RECORRIDO = [
  "presentada",
  "en_revision",
  "reunion",
  "comite",
  "entrada",
  "acuerdo",
  "firmada",
] as const satisfies ReadonlyArray<EstadoCandidatura>;

export const RECORRIDO = CODIGOS_RECORRIDO.map((c) => PASOS.find((p) => p.codigo === c)!);

/** Los del recorrido sin el final: por dónde va una abierta, y adónde se mueve */
export const PASOS_ABIERTOS = RECORRIDO.filter((p) => p.codigo !== "firmada");

/**
 * Los pasos en que una puede estar aunque no formen el recorrido. El Embudo
 * las enseña en una línea aparte, debajo, para que no desaparezcan.
 */
export const FUERA_DEL_RECORRIDO = ["preseleccionada", "nda"] as const satisfies ReadonlyArray<EstadoCandidatura>;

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
 * El siguiente paso natural.
 *
 * El embudo no es una máquina de estados cerrada: a veces una candidata
 * vuelve atrás porque falta información, o se salta la reunión porque ya se
 * conocía. Esto solo dice cuál es el camino de siempre, para que la pantalla
 * pueda ofrecerlo en un clic; mover a cualquier otro sitio sigue siendo
 * posible.
 */
export function siguientePaso(
  codigo: EstadoCandidatura,
): EstadoCandidatura | null {
  /*
   * Después del comité decide el acta, no un clic: el acta firmada crea la
   * compañía y la pasa a entrada. «Pasar a en entrada» a mano la dejaba en
   * entrada sin compañía.
   */
  if (codigo === "comite") return null;
  const i = PASOS_ABIERTOS.findIndex((p) => p.codigo === codigo);
  if (i === -1 || i === PASOS_ABIERTOS.length - 1) {
    return codigo === "acuerdo" ? "firmada" : null;
  }
  return PASOS_ABIERTOS[i + 1].codigo;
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
  if (codigo === "comite") return "[--tono:var(--color-durazno)]";
  return "[--tono:var(--color-cielo)]";
}

import { revisionDe, type Estadio } from "@/lib/estadios";
import { equity } from "@/lib/utils";

/**
 * La preseleccionada: entre el acta de preselección, que crea su compañía,
 * y la firma del Acuerdo (REVISION, 23 dic). En la base la compañía está en
 * `tramo = 'entrada'`; en pantalla es «preseleccionada», no compañía. Lo
 * compartido entre el servidor y los formularios.
 */

/**
 * Cómo va su comité de selección: sin convocar (no hay acta), convocado
 * (hay acta sin firmar por todos) o «entra» (acta firmada). «No entra» no
 * hace falta: la descarta, y una descartada no está en ninguna lista.
 */
export type Seleccion = "sin_convocar" | "convocado" | "entra";

/** El siguiente paso, en palabras de ella, según su revisión de entrada */
export function siguientePasoEntrada(estadio: Estadio | null | undefined): string {
  return revisionDe(estadio) === "due_diligence"
    ? "Ahora, el due diligence: en «Due diligence» tienes lo que te pedimos. Con lo obligatorio validado, el comité de selección decide si entras; si es que sí, te proponemos el Acuerdo."
    : "Ahora, un diagnóstico corto con IWL: tu lista «Diagnóstico», una reunión, tu ficha y tu situación societaria. Con el diagnóstico revisado, el comité de selección decide si entras.";
}

/** El mensaje para ella si se la descarta en la preselección, en la voz de IWL y para editar */
export function mensajeDescartePreseleccionada(contacto: string, startup: string): string {
  const pila = contacto.split(" ")[0] || contacto;
  return (
    `Hola, ${pila}:\n\n` +
    `Gracias por el trabajo de estas semanas con ${startup}. Lo hemos analizado con calma y ` +
    `esta vez no seguimos adelante con la incorporación al programa.\n\n` +
    `[El motivo, si es objetivo y ayuda.]\n\n` +
    `Lo que nos has compartido se queda guardado y bajo el NDA que firmamos.\n\n` +
    `Un saludo,\nEquipo de Inception Woman Lab`
  );
}

/** Lo que hace falta saber de una preseleccionada para decir su paso */
export interface EstadoEntrada {
  estadio: Estadio | null;
  situacionDicha: boolean;
  situacionConfirmada: boolean;
  /**
   * Lo que cuenta para el comité de selección, el mismo número que pone la
   * base en el acta (`app.pendientes_seleccion`): en idea, el diagnóstico;
   * en el resto, lo obligatorio del due diligence.
   */
  hechos: number;
  total: number;
  seleccion: Seleccion;
  /** El estado del último Anexo, si hay */
  anexo: string | null;
}

export type QuienMueve = "ella" | "iwl" | "direccion";

/**
 * El paso en que está una preseleccionada, y a quién le toca moverlo.
 *
 * En el orden del recorrido: situación, due diligence (diagnóstico en
 * idea), comité de selección, propuesta, aceptación y firma. La lista de
 * preseleccionadas del Embudo enseña esto en cada fila.
 *
 * Con lo que cuenta completo, convocar el comité es de IWL. Sin completar
 * también se puede, pero solo dirección y con motivo: eso no es «el paso»,
 * es una excepción, y por eso aquí se espera a ella.
 */
export function pasoEntrada(e: EstadoEntrada): { texto: string; quien: QuienMueve } {
  if (!e.situacionDicha) return { texto: "Falta que diga su situación societaria", quien: "ella" };
  if (!e.situacionConfirmada) return { texto: "Confirmar su situación societaria", quien: "iwl" };

  if (e.seleccion === "sin_convocar") {
    if (e.hechos < e.total) {
      return revisionDe(e.estadio) === "due_diligence"
        ? { texto: `Due diligence: ${e.hechos} de ${e.total} obligatorios`, quien: "ella" }
        : { texto: `Diagnóstico: ${e.hechos} de ${e.total} revisados`, quien: "ella" };
    }
    return { texto: "Convocar el comité de selección", quien: "iwl" };
  }
  if (e.seleccion === "convocado") return { texto: "Firmar el acta del comité de selección", quien: "iwl" };

  if (!e.anexo || e.anexo === "borrador") return { texto: "Proponerle el Acuerdo", quien: "direccion" };
  if (e.anexo === "propuesto" || e.anexo === "comentado") {
    return { texto: "Esperando que acepte la propuesta de Acuerdo", quien: "ella" };
  }
  if (e.anexo === "aceptado") return { texto: "Firmar el Acuerdo", quien: "iwl" };
  return { texto: "Acuerdo firmado", quien: "iwl" };
}

/** La horquilla de equity de un estadio: vacía, no se comprueba */
export interface Horquilla {
  min: number | null;
  max: number | null;
}

/** Lee la horquilla de un estadio del ajuste `equity_horquilla`, sin suponer nada */
export function horquillaDe(ajuste: unknown, estadio: Estadio | null | undefined): Horquilla | null {
  if (!estadio || !ajuste || typeof ajuste !== "object") return null;
  const h = (ajuste as Record<string, { min?: unknown; max?: unknown } | undefined>)[estadio];
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  const min = num(h?.min);
  const max = num(h?.max);
  return min === null && max === null ? null : { min, max };
}

export function fueraDeHorquilla(equity: number | null, h: Horquilla | null): boolean {
  if (equity === null || !h) return false;
  return (h.min !== null && equity < h.min) || (h.max !== null && equity > h.max);
}

export function textoHorquilla(h: Horquilla): string {
  if (h.min !== null && h.max !== null) return `entre el ${equity(h.min)} y el ${equity(h.max)}`;
  if (h.min !== null) return `desde el ${equity(h.min)}`;
  return `hasta el ${equity(h.max)}`;
}

/**
 * Sin sociedad, el equity está comprometido y se materializa al
 * constituirla. Con sociedad desde el principio, no hay nada que contar.
 */
export function estadoEquity(
  situacion: string | null | undefined,
  materializadoOn: string | null | undefined,
): "comprometido" | "materializado" | null {
  if (materializadoOn) return "materializado";
  if (situacion === "sin_constituir" || situacion === "en_constitucion") return "comprometido";
  return null;
}

/**
 * El tope de la preselección con diagnóstico (idea): al llegar, atención;
 * a la semana, vencido. Con due diligence no hay tope: el due diligence ya
 * avisa.
 */
export function estadoTope(
  estadio: Estadio | null | undefined,
  dias: number,
  tope: number,
): "atencion" | "vencido" | null {
  if (revisionDe(estadio) !== "diagnostico" || tope <= 0) return null;
  if (dias >= tope + 7) return "vencido";
  if (dias >= tope) return "atencion";
  return null;
}

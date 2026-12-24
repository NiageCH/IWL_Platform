import { equity, euros, fecha, numero } from "@/lib/utils";

/**
 * Qué ha cambiado entre dos propuestas de Acuerdo (REVISION, 23 dic): ella
 * ve la vigente y, debajo, lo que cambió respecto a la anterior.
 *
 * Compara las copias que guarda la base al proponer (`anexo_versiones`,
 * hecha por `app.contenido_anexo`), no el Anexo vivo: la anterior ya no
 * existe en ningún otro sitio. Cálculo puro, para probarlo solo.
 *
 * Campo a campo y en palabras: horas, dinero, equity, fechas, quién firma
 * y los hitos. Lo que no se dice no ha cambiado.
 */

export interface Cambio {
  campo: string;
  antes: string;
  despues: string;
}

/** Lo que se compara de una copia: el resto de lo que lleva no se enseña aquí */
interface Copia {
  duration_months?: number | null;
  committed_hours?: number | string | null;
  committed_hours_value?: number | string | null;
  committed_cash?: number | string | null;
  equity_pct?: number | string | null;
  starts_on?: string | null;
  ends_on?: string | null;
  other_commitments?: string | null;
  firmantes?: { nombre?: string; apellidos?: string; calidad?: string }[] | null;
  hitos_economicos?: { titulo: string; fecha: string | null; equity_pct: number | string | null; financiacion: number | string | null }[] | null;
  hoja_de_ruta?: { tramo: number; hitos?: { titulo: string; fecha: string | null }[] | null }[] | null;
}

const NADA = "—";

function num(v: number | string | null | undefined): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** Cada campo con cómo se dice: el valor en crudo para comparar y el texto para leer */
const CAMPOS: { campo: string; valor: (c: Copia) => string }[] = [
  { campo: "Duración", valor: (c) => (num(c.duration_months) === null ? NADA : `${numero(num(c.duration_months))} meses`) },
  { campo: "Horas comprometidas", valor: (c) => (num(c.committed_hours) === null ? NADA : `${numero(num(c.committed_hours))} h`) },
  { campo: "Valor de las horas", valor: (c) => (num(c.committed_hours_value) === null ? NADA : euros(num(c.committed_hours_value))) },
  { campo: "Aportación en dinero", valor: (c) => (num(c.committed_cash) === null ? NADA : euros(num(c.committed_cash))) },
  { campo: "Equity", valor: (c) => (num(c.equity_pct) === null ? NADA : equity(num(c.equity_pct))) },
  { campo: "Empieza", valor: (c) => (c.starts_on ? fecha(c.starts_on) : NADA) },
  { campo: "Termina", valor: (c) => (c.ends_on ? fecha(c.ends_on) : NADA) },
  { campo: "Otros compromisos", valor: (c) => c.other_commitments?.trim() || NADA },
  {
    campo: "Firman",
    valor: (c) =>
      (c.firmantes ?? [])
        .map((f) => [f.nombre, f.apellidos].filter(Boolean).join(" "))
        .filter(Boolean)
        .join(", ") || NADA,
  },
];

/** Un hito económico en una línea: fecha, y lo que devenga o libera */
function hitoEconomico(h: NonNullable<Copia["hitos_economicos"]>[number]): string {
  const partes = [h.fecha ? fecha(h.fecha) : "sin fecha"];
  if (num(h.equity_pct) !== null) partes.push(`${equity(num(h.equity_pct))} de equity`);
  if (num(h.financiacion) !== null) partes.push(`${euros(num(h.financiacion))} de financiación`);
  return partes.join(" · ");
}

/** Los hitos de la hoja de ruta, por título: con su fecha */
function hitosDeLaHoja(c: Copia): Map<string, string> {
  const m = new Map<string, string>();
  for (const t of c.hoja_de_ruta ?? []) {
    for (const h of t.hitos ?? []) m.set(h.titulo, h.fecha ? fecha(h.fecha) : "sin fecha");
  }
  return m;
}

/** Dos listas por título: lo que entra, lo que sale y lo que cambia */
function compararPorTitulo(etiqueta: string, antes: Map<string, string>, despues: Map<string, string>): Cambio[] {
  const cambios: Cambio[] = [];
  for (const [titulo, valor] of despues) {
    const previo = antes.get(titulo);
    if (previo === undefined) cambios.push({ campo: `${etiqueta} «${titulo}»`, antes: "No estaba", despues: valor });
    else if (previo !== valor) cambios.push({ campo: `${etiqueta} «${titulo}»`, antes: previo, despues: valor });
  }
  for (const [titulo, valor] of antes) {
    if (!despues.has(titulo)) cambios.push({ campo: `${etiqueta} «${titulo}»`, antes: valor, despues: "Ya no está" });
  }
  return cambios;
}

export function cambiosAnexo(anterior: Copia, actual: Copia): Cambio[] {
  const cambios: Cambio[] = [];
  for (const { campo, valor } of CAMPOS) {
    const antes = valor(anterior);
    const despues = valor(actual);
    if (antes !== despues) cambios.push({ campo, antes, despues });
  }

  const economicos = (c: Copia) => new Map((c.hitos_economicos ?? []).map((h) => [h.titulo, hitoEconomico(h)]));
  cambios.push(...compararPorTitulo("Hito económico", economicos(anterior), economicos(actual)));
  cambios.push(...compararPorTitulo("Hito", hitosDeLaHoja(anterior), hitosDeLaHoja(actual)));
  return cambios;
}

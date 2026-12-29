import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...clases: ClassValue[]) {
  return twMerge(clsx(clases));
}

/**
 * Cifras en euros.
 *
 * `useGrouping: "always"` fuerza el separador también en los números de
 * cuatro dígitos. El español los escribe sin punto —9000, no 9.000— pero en
 * una tabla financiera eso hace que 9000 y 37.600 se lean con formatos
 * distintos en la misma columna. Aquí manda la legibilidad de la columna.
 */
export function euros(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) return "—";
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
    useGrouping: "always",
  }).format(valor);
}

export function numero(valor: number | null | undefined, decimales = 0): string {
  if (valor === null || valor === undefined) return "—";
  return new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
    useGrouping: "always",
  }).format(valor);
}

export function porcentaje(valor: number | null | undefined, decimales = 1): string {
  if (valor === null || valor === undefined) return "—";
  // Espacio duro antes del símbolo, como ya hace Intl con el euro: evita que
  // el % se quede solo al final de una línea
  return `${numero(valor, decimales)}\u00a0%`;
}

/**
 * El equity tal como se escribió: es una cifra contractual y no se redondea
 * nunca (REVISION, 11 nov). Coma española y sin ceros de relleno: «7,5»,
 * «12,25», «10». La columna lleva dos decimales, así que no hay más que
 * enseñar. Todo lo que escribe un equity pasa por aquí.
 */
export function cifraEquity(valor: number | string | null | undefined): string {
  if (valor === null || valor === undefined || valor === "") return "";
  const n = Number(valor);
  if (!Number.isFinite(n)) return "";
  return new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    useGrouping: false,
  }).format(n);
}

/** El equity para leer: «7,5 %», con espacio duro antes del símbolo. Sin dato, «—» */
export function equity(valor: number | string | null | undefined): string {
  const cifra = cifraEquity(valor);
  return cifra ? `${cifra}\u00a0%` : "—";
}

export function fecha(valor: string | Date | null | undefined): string {
  if (!valor) return "—";
  const d = typeof valor === "string" ? new Date(valor) : valor;
  /* Una fecha sin hora («2026-11-15») se lee como medianoche UTC. Pintada
     en la hora local, al oeste de Greenwich salía el día anterior: un hito
     del 15 decía 14 en un navegador de América. Esas se pintan en UTC, que
     es el día que se escribió. */
  const soloDia = typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor);
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(soloDia ? { timeZone: "UTC" } : {}),
  }).format(d);
}

/**
 * La hora de un instante, en Madrid: «18:35». El servidor va en UTC, y
 * «quién abrió qué y cuándo» se lee con la hora de aquí (REVISION, 23 dic).
 */
export function hora(valor: string | Date | null | undefined): string {
  if (!valor) return "—";
  const d = typeof valor === "string" ? new Date(valor) : valor;
  return new Intl.DateTimeFormat("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Madrid",
  }).format(d);
}

/**
 * «28 dic a las 11:02», en Madrid. El día va también en su hora: el servidor
 * está en UTC, y lo enviado pasada la medianoche saldría con el día de antes.
 */
export function diaYHora(valor: string | Date | null | undefined): string {
  if (!valor) return "—";
  const d = typeof valor === "string" ? new Date(valor) : valor;
  const dia = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", timeZone: "Europe/Madrid" }).format(d);
  return `${dia} a las ${hora(d)}`;
}

/**
 * Hoy en Madrid, como `AAAA-MM-DD`. Es el día que cuenta para el programa:
 * una convocatoria que cierra hoy admite hasta las 23:59 de hoy en Madrid.
 * El servidor va en UTC, que en la primera hora del día de Madrid (dos en
 * verano) todavía está en ayer. La base usa la misma regla, en
 * `app.hoy_madrid()`.
 */
export function hoyMadrid(ahora: Date = new Date()): string {
  // en-CA escribe las fechas como AAAA-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ahora);
}

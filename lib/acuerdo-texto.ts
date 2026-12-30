import { erroresFormato } from "@/lib/nda-formato";

/**
 * El Acuerdo de incorporación: su plantilla (REVISION, 30 dic).
 *
 * La completa la base al proponer (`app.acuerdo_para`), dentro de la misma
 * operación que hace la copia: ella lee, acepta y firma ese texto. Aquí solo
 * se comprueba antes de guardarla. La lista está también en la base
 * (`app.problema_plantilla_acuerdo`): si se añade uno aquí, se añade allí.
 */
export const MARCADORES_ACUERDO = {
  startup: "Nombre de la compañía",
  sociedad: "Denominación social, o «sociedad pendiente de constituir»",
  cif: "CIF, o «pendiente de constituir»",
  firmantes: "Quién firma y en calidad de qué, como se dice al proponerlo",
  lugar: "Lugar de firma, el mismo del NDA",
} as const;

const ETIQUETA = /\{\{\s*([#/]?)([^{}]*?)\s*\}\}/g;

/** Lo que no deja guardar la plantilla */
export function erroresPlantillaAcuerdo(texto: string): string[] {
  const errores: string[] = [];
  for (const [entera, signo, nombre] of texto.matchAll(ETIQUETA)) {
    if (signo || !(nombre in MARCADORES_ACUERDO)) errores.push(`«${entera}» no es un marcador que la plataforma conozca`);
  }
  errores.push(...erroresFormato(texto));
  return [...new Set(errores)];
}

/** Lo que no deja usarla: lo anterior, o un hueco entre corchetes */
export function problemaAcuerdoParaProponer(texto: string): string | null {
  const [primero] = erroresPlantillaAcuerdo(texto);
  if (primero) return `${primero}.`;
  const huecos = [...new Set([...texto.replace(ETIQUETA, "").matchAll(/\[[^\]\n]{0,250}\]/g)].map((m) => m[0]))];
  return huecos.length
    ? `La plantilla tiene huecos sin marcador: ${huecos.slice(0, 3).join(", ")}. Cámbialos por un marcador o por el texto.`
    : null;
}

/** El Acuerdo tal como va dentro de la copia de una propuesta */
export interface AcuerdoDeCopia {
  plantilla_version: number;
  texto: string;
  hash: string;
}

export interface FirmaAcuerdo {
  id: string;
  version_id: string;
  parte: string;
  nombre: string;
  calidad: string;
  documento: string | null;
  cargo: string | null;
  correo: string | null;
  profile_id: string | null;
  contenido_hash: string;
  firmado_at: string;
  ip: string | null;
  ua: string | null;
}

/** Los nombres que todavía no han firmado esa copia, sin repetir */
export function faltanPorFirmar(
  firmantes: { nombre?: string; calidad?: string }[] | null | undefined,
  firmas: Pick<FirmaAcuerdo, "parte" | "nombre" | "calidad">[],
): string[] {
  const hechas = new Set(firmas.filter((f) => f.parte === "fundadora").map((f) => `${f.nombre}|${f.calidad}`));
  return [...new Set((firmantes ?? []).flatMap((f) => (f.nombre && !hechas.has(`${f.nombre}|${f.calidad}`) ? [f.nombre] : [])))];
}

import { SECTORES_TESIS } from "@/lib/candidatura-nueva";
import { erroresFormato } from "@/lib/nda-formato";

/**
 * El Acuerdo de colaboración de mentor: marcadores y texto completado
 * (REVISION, 28 dic). Las mismas reglas que el NDA —lista cerrada, el hash
 * sobre el texto completado, el mismo código en el navegador y en el
 * servidor— con sus propios marcadores.
 *
 * La lista está también en la base (`app.marcadores_mentor_desconocidos`).
 * Si se añade uno aquí, se añade allí.
 */
export const MARCADORES_MENTOR = {
  lugar: "Lugar de firma, el mismo del NDA",
  nombre_apellidos: "Nombre y apellidos del mentor",
  documento: "Su DNI, NIE o pasaporte; lo escribe él",
  domicilio: "Su domicilio; lo escribe él",
  correo: "Su correo, el de la cuenta",
  telefono: "Su teléfono; lo escribe él",
  trayectoria: "Su trayectoria profesional; la escribe él",
  areas: "Sus áreas de especialización; las escribe él",
  sectores: "Los sectores en que puede intervenir; los marca él",
  disponibilidad: "Su disponibilidad general; la escribe él",
  relaciones: "Las relaciones que declara por la cláusula 10.1; las escribe él",
  perfil_publico: "LinkedIn u otro perfil público, si lo da",
} as const;

export const OTROS = "Otros";
export const SECTORES_MENTOR = [...SECTORES_TESIS, OTROS] as const;

/** Los datos del Anexo I, como se guardan con cada firma */
export interface PerfilMentor {
  documento: string;
  domicilio: string;
  telefono: string;
  trayectoria: string;
  areas: string;
  sectores: string[];
  /** Cuáles, si marcó «Otros» */
  otros_sectores: string;
  disponibilidad: string;
  relaciones: string;
  perfil_publico: string;
}

export interface DatosAcuerdoMentor extends PerfilMentor {
  nombre_apellidos: string;
  correo: string;
  lugar: string;
}

const ETIQUETA = /\{\{\s*([#/]?)([^{}]*?)\s*\}\}/g;
const ANEXO = /^###\s+(ANEXO I(?:\s.*)?)$/m;

/**
 * Lo que escribe el mentor, para dentro del texto: en una línea y sin nada
 * que el intérprete tome por una marca. Un corchete suyo no es un hueco de
 * la plantilla, y un salto de línea seguido de «#» abriría una sección.
 */
export function enElTexto(valor: string): string {
  return valor
    .replace(/[{}]|\*\*/g, "")
    .replace(/\[/g, "(")
    .replace(/\]/g, ")")
    .replace(/\s+/g, " ")
    .trim();
}

export function sectoresDichos(p: Pick<PerfilMentor, "sectores" | "otros_sectores">): string {
  return p.sectores.map((s) => (s === OTROS && p.otros_sectores.trim() ? `${OTROS} (${p.otros_sectores.trim()})` : s)).join(", ");
}

/** El texto con sus datos. Uno vacío deja el marcador, para que se vea qué falta */
export function completarAcuerdoMentor(plantilla: string, d: DatosAcuerdoMentor): string {
  const valores: Record<string, string> = {
    ...(Object.fromEntries(
      Object.entries(d).filter((e): e is [string, string] => typeof e[1] === "string"),
    )),
    sectores: sectoresDichos(d),
    // «En su caso», dice el Anexo: no darlo es una respuesta
    perfil_publico: d.perfil_publico.trim() || "No indica",
  };
  return plantilla.replace(/\r\n?/g, "\n").replace(ETIQUETA, (entera, signo: string, nombre: string) => {
    if (signo) return entera;
    return enElTexto(valores[nombre] ?? "") || entera;
  });
}

/**
 * Solo el Anexo I, para el que sustituye al firmado: la misma sección de la
 * plantilla, con su rótulo como título. No se le añade ni una palabra.
 */
export function plantillaAnexoI(plantilla: string): string {
  const texto = plantilla.replace(/\r\n?/g, "\n");
  const m = texto.match(ANEXO);
  if (!m || m.index === undefined) return "";
  return texto.slice(m.index).replace(ANEXO, "# $1").trim();
}

/** Los marcadores que quedan sin dato */
export function faltanEn(texto: string): string[] {
  return [...new Set([...texto.matchAll(ETIQUETA)].map((m) => m[2]))];
}

/** Lo que no deja guardar la plantilla */
export function erroresPlantillaMentor(texto: string): string[] {
  const errores: string[] = [];
  for (const [entera, signo, nombre] of texto.matchAll(ETIQUETA)) {
    if (signo || !(nombre in MARCADORES_MENTOR)) errores.push(`«${entera}» no es un marcador que la plataforma conozca`);
  }
  if (!ANEXO.test(texto.replace(/\r\n?/g, "\n"))) {
    errores.push("Falta el Anexo I: una sección «### ANEXO I · …» después de las firmas del Acuerdo");
  }
  errores.push(...erroresFormato(texto));
  return [...new Set(errores)];
}

/** Lo que no deja firmar con ella: lo anterior, o un hueco entre corchetes */
export function problemaMentorParaEnviar(plantilla: string): string | null {
  const [primero] = erroresPlantillaMentor(plantilla);
  if (primero) return `${primero}.`;
  const corchetes = [...new Set([...plantilla.replace(ETIQUETA, "").matchAll(/\[[^\]\n]{0,80}\]/g)].map((m) => m[0]))];
  return corchetes.length
    ? `La plantilla tiene huecos sin marcador: ${corchetes.slice(0, 3).join(", ")}. Cámbialos por un marcador o por el texto.`
    : null;
}

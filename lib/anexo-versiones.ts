import { cambiosAnexo, type Cambio, type CopiaAnexo } from "@/lib/anexo-cambios";

/**
 * Las propuestas de Acuerdo, numeradas y con lo que cambió en cada una
 * (REVISION, 23 dic). Sale de las copias que hace la base al proponer.
 *
 * El número es el de la propuesta dentro de su Anexo: la primera, la
 * segunda… La «versión» del Anexo es otra cosa, el contrato: la 2 es una
 * renovación, no una negociación.
 */

/** Dónde lee ella la propuesta: el correo, su «Te toca» y su inicio llevan aquí */
export const RUTA_PROPUESTA = "/proyecto/programa#propuesta";

export interface VersionAnexo {
  id: string;
  annex_id: string;
  momento: string;
  contenido: unknown;
  autor_nombre: string | null;
  created_at: string;
}

export interface VersionLeida extends VersionAnexo {
  copia: CopiaAnexo;
  /** Qué propuesta es; nulo en la copia de la firma */
  numero: number | null;
  /** Contra la propuesta anterior; nulo si es la primera */
  cambios: Cambio[] | null;
}

/** De la más antigua a la más reciente */
export function leerVersiones(versiones: VersionAnexo[]): VersionLeida[] {
  const cuantas = new Map<string, number>();
  const ultima = new Map<string, CopiaAnexo>();
  return [...versiones]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((v) => {
      const copia = (v.contenido ?? {}) as CopiaAnexo;
      if (v.momento !== "propuesto") return { ...v, copia, numero: null, cambios: null };
      const numero = (cuantas.get(v.annex_id) ?? 0) + 1;
      const previa = ultima.get(v.annex_id);
      cuantas.set(v.annex_id, numero);
      ultima.set(v.annex_id, copia);
      return { ...v, copia, numero, cambios: previa ? cambiosAnexo(previa, copia) : null };
    });
}

/** La última propuesta de un Anexo: la que ella tiene delante */
export function propuestaVigente(versiones: VersionLeida[], annexId: string | null | undefined): VersionLeida | null {
  return versiones.findLast((v) => v.annex_id === annexId && v.numero !== null) ?? null;
}

/**
 * La que IWL está revisando, para quien no ve borradores: lo último que hay
 * es una propuesta de un Anexo que ya no se le enseña.
 */
export function propuestaEnRevision(versiones: VersionLeida[], anexoVisible: string | null | undefined): VersionLeida | null {
  const ultima = versiones.at(-1);
  return ultima && ultima.numero !== null && ultima.annex_id !== anexoVisible ? ultima : null;
}

/** Sobre qué propuesta se escribió un comentario: la vigente en ese momento */
export function propuestaComentada(versiones: VersionLeida[], annexId: string, cuando: string): number | null {
  const antes = versiones.filter(
    (v) => v.annex_id === annexId && v.numero !== null && Date.parse(v.created_at) <= Date.parse(cuando),
  );
  return antes.at(-1)?.numero ?? null;
}

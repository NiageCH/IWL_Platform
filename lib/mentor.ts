import type { EstadoVisual } from "@/lib/estados";
import type { PerfilMentor } from "@/lib/mentor-texto";
import { diaYHora, fecha } from "@/lib/utils";

/**
 * En qué está el Acuerdo de un mentor (REVISION, 28 dic). Cálculo puro: lo
 * dicen igual su pantalla, su ficha, la lista de personas y los avisos. Quien
 * abre o cierra la puerta es la base (`app.mentor_sin_acuerdo`).
 */

export interface DocumentoMentor {
  id: string;
  tipo: "acuerdo" | "anexo_i";
  numero: number;
  plantilla_id: string;
  plantilla_version: number;
  datos: PerfilMentor;
  firmado_at: string;
  firmante_nombre: string;
  contrafirmado_at: string | null;
  contrafirmante_nombre: string | null;
  retirado_at: string | null;
}

export interface SituacionMentor {
  /** Por las dos partes: lo que abre la puerta */
  acuerdo: DocumentoMentor | null;
  /** El Anexo I que vale hoy: el último firmado por los dos, o el del Acuerdo */
  perfil: DocumentoMentor | null;
  /** Firmado por el mentor y sin contrafirmar */
  pendiente: DocumentoMentor | null;
  /** De los que ya acompañaban antes. `hasta` nulo: aún no hay texto que firmar */
  margen: { hasta: string | null } | null;
  documentos: DocumentoMentor[];
}

export function situacionMentor(documentos: DocumentoMentor[], margen: { hasta: string | null } | null): SituacionMentor {
  const orden = [...documentos].sort((a, b) => b.numero - a.numero);
  const cerrados = orden.filter((d) => d.contrafirmado_at);
  return {
    acuerdo: cerrados.find((d) => d.tipo === "acuerdo") ?? null,
    perfil: cerrados[0] ?? null,
    pendiente: orden.find((d) => !d.contrafirmado_at && !d.retirado_at) ?? null,
    margen,
    documentos: orden,
  };
}

/** Si entra a sus compañías: lo mismo que responde la base */
export function tieneAcceso(s: SituacionMentor, ahora = new Date()): boolean {
  if (s.acuerdo) return true;
  return Boolean(s.margen && (s.margen.hasta === null || new Date(s.margen.hasta) > ahora));
}

/** La pastilla. Nulo con el Acuerdo firmado: ahí manda el estado de su cuenta */
export function estadoAcuerdo(
  s: SituacionMentor,
  ahora = new Date(),
): { valor: EstadoVisual; rotulo: string } | null {
  if (s.acuerdo) return null;
  if (s.pendiente) return { valor: "curso", rotulo: "Firmado · falta la firma de IWL" };
  if (s.margen) {
    if (!s.margen.hasta) return { valor: "pendiente", rotulo: "Acuerdo pendiente" };
    return new Date(s.margen.hasta) > ahora
      ? { valor: "atencion", rotulo: `Acuerdo pendiente · hasta el ${fecha(s.margen.hasta)}` }
      : { valor: "vencido", rotulo: "Sin Acuerdo · acceso parado" };
  }
  return { valor: "pendiente", rotulo: "Invitado · Acuerdo pendiente" };
}

export interface PasoMentor {
  texto: string;
  cuando: string | null;
}

/** El alta paso a paso: «Cuenta creada · Acuerdo firmado por él · Contrafirmado por IWL» */
export function pasosMentor(s: SituacionMentor, cuentaCreada: string | null, propio = false): PasoMentor[] {
  const suyo = s.acuerdo ?? (s.pendiente?.tipo === "acuerdo" ? s.pendiente : null);
  return [
    { texto: "Cuenta creada", cuando: cuentaCreada },
    { texto: propio ? "Acuerdo firmado por ti" : "Acuerdo firmado por él", cuando: suyo?.firmado_at ?? null },
    { texto: "Contrafirmado por IWL", cuando: suyo?.contrafirmado_at ?? null },
  ];
}

export const NOMBRE_DOCUMENTO: Record<DocumentoMentor["tipo"], string> = {
  acuerdo: "Acuerdo de colaboración, con su Anexo I",
  anexo_i: "Anexo I sustitutivo",
};

/** Si es el que vale, uno de antes o uno a medias */
export function estadoDocumento(d: DocumentoMentor, s: SituacionMentor): { valor: EstadoVisual; rotulo: string } {
  if (d.retirado_at) return { valor: "no_aplica", rotulo: "Sustituido antes de contrafirmarse" };
  if (!d.contrafirmado_at) return { valor: "curso", rotulo: "Falta la firma de IWL" };
  if (d.tipo === "anexo_i" && d.id !== s.perfil?.id) return { valor: "no_aplica", rotulo: "Sustituido por otro" };
  return { valor: "hecho", rotulo: "Firmado por las dos partes" };
}

/** Cuándo firmó cada parte */
export function firmasDichas(d: DocumentoMentor): string {
  const el = `${d.firmante_nombre}, el ${diaYHora(d.firmado_at)}`;
  return d.contrafirmado_at ? `${el} · Por IWL, ${d.contrafirmante_nombre}, el ${diaYHora(d.contrafirmado_at)}` : el;
}

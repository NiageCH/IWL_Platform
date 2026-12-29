import { hora, type FirmaNda } from "@/lib/firmas";
import { interpretarNda, tituloDe } from "@/lib/nda-formato";
import { pintarPiezas } from "@/lib/nda-pdf";
import { DocumentoIwl, type DatoRegistro } from "@/lib/pdf";

/**
 * El PDF de lo que firma un mentor, con el formato del NDA y del Anexo: el
 * texto exacto que se firmó y, en la última página, el registro de firmas.
 * Se genera al abrirlo, de lo que hay en la base, que no cambia.
 */
export interface DatosMentorPdf {
  id: string;
  /** El texto completado que se firmó */
  texto: string;
  hash: string;
  version: number;
  documento: string;
  mentor: FirmaNda;
  iwl: (FirmaNda & { cargo: string | null }) | null;
  /** De un Anexo I sustitutivo: cuándo se firmó el que sustituye */
  sustituyeAlDel?: string | null;
  generado: string;
}

export function registroMentor(d: DatosMentorPdf): DatoRegistro[] {
  return [
    { tipo: "dato", etiqueta: "Documento", valor: d.id },
    { tipo: "dato", etiqueta: "Plantilla", valor: `versión ${d.version}` },
    { tipo: "dato", etiqueta: "Hash SHA-256 del texto firmado", valor: d.hash, mono: true },
    {
      tipo: "dato",
      etiqueta: "Fecha de Efecto, la de la última firma",
      valor: d.iwl ? `${hora(d.iwl.cuando, "Europe/Madrid")} (Madrid)` : "Pendiente de la firma de IWL",
    },
    ...(d.sustituyeAlDel
      ? [{ tipo: "dato" as const, etiqueta: "Sustituye al Anexo I firmado el", valor: `${hora(d.sustituyeAlDel, "Europe/Madrid")} (Madrid)` }]
      : []),
    { tipo: "dato", etiqueta: "Documento de identidad del mentor", valor: d.documento },
    { tipo: "firmante", rotulo: "Firma del mentor", firma: d.mentor },
    ...(d.iwl
      ? [
          {
            tipo: "firmante" as const,
            rotulo: "Firma de Inception Woman Lab, S.L.",
            firma: { ...d.iwl, nombre: d.iwl.cargo ? `${d.iwl.nombre}, ${d.iwl.cargo}` : d.iwl.nombre },
          },
        ]
      : [{ tipo: "nota" as const, texto: "Falta la firma de Inception Woman Lab: hasta entonces no tiene efecto." }]),
    {
      tipo: "dato",
      etiqueta: "PDF generado",
      valor: `${hora(d.generado, "Europe/Madrid")} (Madrid) · ${hora(d.generado, "UTC")} (UTC)`,
    },
    {
      tipo: "nota",
      texto: "Firmado electrónicamente por cada parte desde su cuenta, y registrado por la plataforma de Inception Woman Lab.",
    },
  ];
}

export async function generarPdfMentor(d: DatosMentorPdf): Promise<Uint8Array> {
  const piezas = interpretarNda(d.texto);
  const titulo = tituloDe(piezas) ?? "Acuerdo de colaboración";
  const doc = await DocumentoIwl.crear({
    titulo: `${titulo} · ${d.mentor.nombre}`,
    cabecera: `${titulo} · versión ${d.version}`,
  });
  // El Anexo I empieza en su página: es un documento dentro del otro
  pintarPiezas(doc, piezas, (p) => p.tipo === "seccion" && p.texto.startsWith("ANEXO"));
  doc.registro("Registro de firmas", registroMentor(d));
  return doc.terminar();
}

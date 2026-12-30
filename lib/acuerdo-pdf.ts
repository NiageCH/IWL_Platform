import type { AcuerdoDeCopia, FirmaAcuerdo } from "@/lib/acuerdo-texto";
import { hora } from "@/lib/firmas";
import { interpretarNda, tituloDe } from "@/lib/nda-formato";
import { pintarPiezas } from "@/lib/nda-pdf";
import { DocumentoIwl, type DatoRegistro } from "@/lib/pdf";

/**
 * El Acuerdo de incorporación en PDF, con el formato del NDA: el texto de la
 * propuesta tal cual y, en la última página, quién lo ha firmado. Las cifras
 * y los hitos van en el Anexo; el hash del registro es el de todo junto.
 */
export interface DatosAcuerdoPdf {
  compania: string;
  acuerdo: AcuerdoDeCopia;
  /** Las de esa copia. Sin ninguna, es la propuesta que todavía se está leyendo */
  firmas: FirmaAcuerdo[];
  faltan: string[];
  /** Consta como firmado, pero no aquí: ante notario, o alguien sin cuenta */
  fuera?: boolean;
  generado: string;
}

const CALIDAD: Record<string, string> = { representante: "en nombre de la sociedad", personal: "a título personal" };

export function registroAcuerdo(d: DatosAcuerdoPdf): DatoRegistro[] {
  const ellas = d.firmas.filter((f) => f.parte === "fundadora");
  const iwl = d.firmas.find((f) => f.parte === "iwl");
  const rastro = (f: FirmaAcuerdo, nombre: string) => ({
    nombre,
    correo: f.correo,
    cuando: f.firmado_at,
    ip: f.ip,
    navegador: f.ua,
  });
  return [
    { tipo: "dato", etiqueta: "Plantilla", valor: `versión ${d.acuerdo.plantilla_version}` },
    { tipo: "dato", etiqueta: "Hash SHA-256 del texto del Acuerdo", valor: d.acuerdo.hash, mono: true },
    ...(d.firmas[0]
      ? [
          {
            tipo: "dato" as const,
            etiqueta: "Hash SHA-256 de lo firmado: Acuerdo, Anexo y hoja de ruta",
            valor: d.firmas[0].contenido_hash,
            mono: true,
          },
        ]
      : []),
    ...ellas.map((f) => ({
      tipo: "firmante" as const,
      rotulo: `Firma del Proyecto, ${CALIDAD[f.calidad] ?? f.calidad}`,
      firma: rastro(f, `${f.nombre}, documento ${f.documento ?? "—"}`),
    })),
    ...(iwl
      ? [
          {
            tipo: "firmante" as const,
            rotulo: "Firma de Inception Woman Lab, S.L.",
            firma: rastro(iwl, iwl.cargo ? `${iwl.nombre}, ${iwl.cargo}` : iwl.nombre),
          },
        ]
      : []),
    ...(d.fuera
      ? [{ tipo: "nota" as const, texto: "Se firmó fuera de la plataforma. Este es el texto de la propuesta que se aceptó." }]
      : d.faltan.length || !iwl
      ? [
          {
            tipo: "nota" as const,
            texto: `Falta la firma de ${[...d.faltan, ...(iwl ? [] : ["Inception Woman Lab, S.L."])].join(" y de ")}: hasta entonces no tiene efecto.`,
          },
        ]
      : [
          {
            tipo: "nota" as const,
            texto: "Firmado electrónicamente por cada parte desde su cuenta, y registrado por la plataforma de Inception Woman Lab.",
          },
        ]),
    {
      tipo: "dato",
      etiqueta: "PDF generado",
      valor: `${hora(d.generado, "Europe/Madrid")} (Madrid) · ${hora(d.generado, "UTC")} (UTC)`,
    },
  ];
}

export async function generarPdfAcuerdo(d: DatosAcuerdoPdf): Promise<Uint8Array> {
  const piezas = interpretarNda(d.acuerdo.texto);
  const titulo = tituloDe(piezas) ?? "Acuerdo de incorporación";
  const doc = await DocumentoIwl.crear({ titulo: `${titulo} · ${d.compania}`, cabecera: `${titulo} · ${d.compania}` });
  pintarPiezas(doc, piezas);
  doc.registro(d.firmas.length || d.fuera ? "Registro de firmas" : "Propuesta sin firmar", registroAcuerdo(d));
  return doc.terminar();
}

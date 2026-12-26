import { BotonAbrir } from "@/components/formularios/expediente";
import { Bloque, Metadato, TituloBloque } from "@/components/ui/primitivas";
import { peso } from "@/lib/subidas";
import { fecha } from "@/lib/utils";

export interface Adjunto {
  id: string;
  nombre: string;
  mime: string | null;
  bytes: number | null;
  created_at: string;
  /** Para qué es: «Prueba del estadio», la petición a la que responde… */
  para: string;
  /** Es un enlace y no un archivo: no tiene tipo ni tamaño */
  esEnlace?: boolean;
}

/** El tipo, como se dice: «PDF», «Imagen», no `application/pdf` */
export function tipoDeArchivo(mime: string | null, nombre: string): string {
  const m = (mime ?? "").toLowerCase();
  if (m === "application/pdf") return "PDF";
  if (m.startsWith("image/")) return "Imagen";
  if (m.includes("word")) return "Word";
  if (m.includes("sheet") || m.includes("excel") || m === "text/csv") return "Hoja de cálculo";
  if (m.includes("presentation") || m.includes("powerpoint")) return "Presentación";
  const ext = nombre.match(/\.([a-z0-9]{1,5})$/i)?.[1];
  return ext ? ext.toUpperCase() : "Archivo";
}

export function tamano(bytes: number | null): string {
  return bytes === null ? "—" : peso(bytes);
}

/**
 * Lo que ha adjuntado la candidata, en su ficha del Embudo (REVISION,
 * 23 dic).
 *
 * Antes la ficha enseñaba el nombre de la prueba y nada más, y la lista de
 * documentos solo salía con peticiones, que es el flujo de antes del
 * 10 nov: con una candidatura nueva, IWL no podía abrir lo que tenía que
 * mirar para decidir si pasaba a revisión. Sale en cuanto hay algo, sea
 * cual sea el paso. «Abrir» deja constancia en «Qué ha pasado».
 */
export function AdjuntosCandidatura({ adjuntos }: { adjuntos: Adjunto[] }) {
  if (adjuntos.length === 0) return null;
  return (
    <Bloque id="adjuntos" className="scroll-mt-48">
      <TituloBloque accion={<Metadato>{adjuntos.length === 1 ? "1 documento" : `${adjuntos.length} documentos`}</Metadato>}>
        Lo que ha adjuntado
      </TituloBloque>
      <ul className="divide-y divide-filete">
        {adjuntos.map((a) => (
          <li key={a.id} className="flex flex-col gap-1 px-5 py-3">
            <span className="text-sm font-medium text-titular [overflow-wrap:anywhere]">{a.nombre}</span>
            <span className="text-xs text-metadato">
              {a.para} ·{" "}
              {a.esEnlace ? (
                "Enlace"
              ) : (
                <>
                  {tipoDeArchivo(a.mime, a.nombre)} · <span className="cifra">{tamano(a.bytes)}</span>
                </>
              )}{" "}
              · {fecha(a.created_at)}
            </span>
            <span>
              {a.esEnlace ? <BotonAbrir enlaceId={a.id}>Abrir</BotonAbrir> : <BotonAbrir documentoId={a.id}>Abrir</BotonAbrir>}
            </span>
          </li>
        ))}
      </ul>
    </Bloque>
  );
}

import { Estado } from "@/components/ui/estado";
import { Bloque, Metadato, TituloBloque } from "@/components/ui/primitivas";
import { AbrirNda } from "@/components/formularios/abrir-nda";
import { RegenerarPdfNda } from "@/components/formularios/nda-iwl";
import type { NdaFirmado } from "@/lib/datos/nda";
import { fecha } from "@/lib/utils";

/**
 * El NDA en la ficha de la candidatura: cuándo lo aceptó, con qué versión y
 * su PDF. Los de antes del 22 nov dicen también quién los firmó por IWL.
 */
export function BloqueNda({
  candidaturaId,
  nda,
  esDireccion,
}: {
  candidaturaId: string;
  nda: NdaFirmado | null;
  esDireccion: boolean;
}) {
  const casilla = nda?.modo === "casilla";
  const conPdf = Boolean(nda?.documento_id || nda?.evidencia_url);

  return (
    <Bloque id="nda" className="scroll-mt-48">
      <TituloBloque
        accion={
          <Estado
            valor={nda?.firmado_at ? "hecho" : "no_aplica"}
            rotulo={!nda?.firmado_at ? "Sin NDA" : casilla ? "Aceptado" : "Firmado"}
          />
        }
      >
        NDA
      </TituloBloque>
      <div className="flex flex-col gap-3 px-5 py-4 text-sm text-secundario">
        {nda?.firmado_at ? (
          <p>
            {nda.externo
              ? "Firmado fuera de la plataforma"
              : casilla
                ? `Aceptado con la casilla por ${nda.firmante_nombre}, al presentarse,`
                : `Firmado por ${nda.firmante_nombre}`}{" "}
            el {fecha(nda.firmado_at)}
            {nda.texto_version ? <Metadato> · versión {nda.texto_version}</Metadato> : null}
          </p>
        ) : (
          <p>No consta su NDA. Se acepta al presentarse, antes de enviar nada.</p>
        )}
        {nda?.contrafirmado_at ? (
          <p>
            Por IWL, {nda.contrafirmante_nombre}, el {fecha(nda.contrafirmado_at)}
          </p>
        ) : null}
        {conPdf ? (
          <div>
            <AbrirNda candidaturaId={candidaturaId} />
          </div>
        ) : casilla && nda?.firmado_at && esDireccion ? (
          <RegenerarPdfNda candidaturaId={candidaturaId} />
        ) : null}
      </div>
    </Bloque>
  );
}

import type { ReactNode } from "react";
import { AceptarAnexo, ComentarAnexo, FirmarPropuesta } from "@/components/formularios/acuerdo";
import { Bloque, Metadato, SinDatos, TituloBloque } from "@/components/ui/primitivas";
import { ComentariosAcuerdo, ESTADOS_ANEXO, ListaFirmas, QueHaCambiado } from "@/components/vistas/acuerdo";
import { CifrasAnexo, HistorialAnexo } from "@/components/vistas/anexo";
import { TextoNda } from "@/components/vistas/texto-nda";
import { faltanPorFirmar } from "@/lib/acuerdo-texto";
import type { CopiaAnexo } from "@/lib/anexo-cambios";
import type { VersionLeida } from "@/lib/anexo-versiones";
import { leerFirmasAcuerdo } from "@/lib/datos/acuerdo";
import { nombrePersona } from "@/lib/etiquetas";
import type { Situacion } from "@/lib/societario";
import { personaActual } from "@/lib/supabase/servidor";
import { fecha } from "@/lib/utils";

/**
 * La propuesta de Acuerdo, para quien tiene que responderla (REVISION, 30
 * dic): el Acuerdo, el Anexo y la hoja de ruta, enteros y cada uno en PDF;
 * lo que ha cambiado, si no es la primera; comentar, aceptar y firmar.
 *
 * Sale todo de la copia que hizo la base al proponer, no del Anexo ni de la
 * hoja de ruta de hoy: lo que lee es lo que acepta y lo que firma.
 */
export async function PropuestaParaElla({
  anexo,
  compania,
  propuesta,
  versiones,
  personaId,
}: {
  anexo: { id: string; status: string; propuesto_at: string | null; aceptado_at: string | null; equity_fuera_motivo?: string | null };
  compania: { id: string; slug: string; tramo: string; situacion_societaria: string | null };
  propuesta: VersionLeida;
  versiones: VersionLeida[];
  personaId: string | null;
}) {
  const { copia } = propuesta;
  const numero = propuesta.numero ?? 1;
  const aceptada = anexo.status === "aceptado";
  const enEntrada = compania.tramo === "entrada";
  const pdf = (parte: string) => `/anexo/${anexo.id}?parte=${parte}`;

  return (
    <Bloque id="propuesta" className="scroll-mt-48">
      <TituloBloque accion={<Metadato>{ESTADOS_ANEXO[anexo.status] ?? anexo.status}</Metadato>}>
        {enEntrada ? "Propuesta de Acuerdo" : "Propuesta de Anexo"}
      </TituloBloque>
      <div className="flex flex-col gap-4 px-4 py-4">
        <p className="text-sm text-cuerpo">
          {aceptada
            ? `Propuesta de Acuerdo aceptada el ${fecha(anexo.aceptado_at)}. Falta firmarla.`
            : `Propuesta de Acuerdo del ${fecha(anexo.propuesto_at)}${numero > 1 ? `, la ${numero}.ª` : ""}. Léela, coméntala si algo no te encaja y acéptala cuando esté bien.`}
        </p>
        {propuesta.cambios ? <QueHaCambiado cambios={propuesta.cambios} numero={numero} /> : null}
      </div>

      {enEntrada ? (
        <Documento titulo="El Acuerdo" pdf={copia.acuerdo ? { href: pdf("acuerdo"), texto: "Descargar el Acuerdo en PDF" } : null}>
          {copia.acuerdo ? (
            <div
              className="mx-4 max-h-[32rem] overflow-y-auto rounded-lg border border-filete bg-hundido py-5 pr-5 pl-2"
              tabIndex={0}
              role="region"
              aria-label="Texto del Acuerdo"
            >
              <TextoNda texto={copia.acuerdo.texto} />
            </div>
          ) : (
            <p className="px-4 text-sm text-secundario">
              Las condiciones generales, iguales para toda la cohorte. Inception Woman Lab te las envía aparte para
              leerlas y firmarlas. Lo que es solo de tu proyecto está aquí debajo.
            </p>
          )}
        </Documento>
      ) : null}

      <Documento titulo="El Anexo de Programa" pdf={{ href: pdf("anexo"), texto: "Descargar el Anexo en PDF" }}>
        <CifrasAnexo a={copia} situacion={compania.situacion_societaria as Situacion | null} materializado={null} />
        <div className="flex flex-col gap-3 px-4 text-sm">
          {copia.other_commitments ? <p className="text-secundario">{copia.other_commitments}</p> : null}
          {anexo.equity_fuera_motivo ? (
            <p className="text-secundario">
              <span className="text-metadato">El equity se sale de la horquilla de su estadio: </span>
              {anexo.equity_fuera_motivo}
            </p>
          ) : null}
          {copia.firmantes?.length ? (
            <div>
              <Metadato>Firman el Acuerdo</Metadato>
              <ul className="mt-1 text-titular">
                {copia.firmantes.map((f) => (
                  <li key={`${f.calidad}-${f.nombre}`}>
                    {f.nombre}
                    <span className="text-metadato">
                      {f.calidad === "representante" ? " · en nombre de la sociedad" : " · a título personal"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </Documento>

      <Documento titulo="La hoja de ruta" pdf={{ href: pdf("hoja"), texto: "Descargar la hoja de ruta en PDF" }}>
        <HojaDeLaCopia copia={copia} />
      </Documento>

      <div className="flex flex-col gap-4 border-t border-filete px-4 py-4">
        <ComentariosAcuerdo annexId={anexo.id} slug={compania.slug} versiones={versiones} responde={false} />
        {aceptada ? (
          copia.acuerdo ? (
            <Firma propuesta={propuesta} slug={compania.slug} personaId={personaId} />
          ) : (
            <p className="text-sm text-secundario">Ya está de tu parte. Inception Woman Lab te escribe para firmarla.</p>
          )
        ) : (
          <>
            <ComentarAnexo annexId={anexo.id} companyId={compania.id} slug={compania.slug} />
            <div className="flex flex-col gap-2 border-t border-filete pt-4">
              <p className="text-sm text-cuerpo">
                {copia.acuerdo ? "Cuando esté bien, acéptala. Después la firmas aquí mismo." : "Cuando esté bien, acéptala."}
              </p>
              <AceptarAnexo id={anexo.id} version={propuesta.id} slug={compania.slug} />
            </div>
          </>
        )}
      </div>
      <HistorialAnexo versiones={versiones} />
    </Bloque>
  );
}

function Documento({ titulo, pdf, children }: { titulo: string; pdf: { href: string; texto: string } | null; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-filete py-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4">
        <h3 className="text-sm font-semibold text-titular">{titulo}</h3>
        {pdf ? (
          <a href={pdf.href} className="enlace text-sm text-acento-texto" target="_blank" rel="noreferrer">
            {pdf.texto}
          </a>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/** La hoja de ruta de la copia, con las fechas y lo que da por cumplido cada hito */
function HojaDeLaCopia({ copia }: { copia: CopiaAnexo }) {
  const tramos = copia.hoja_de_ruta ?? [];
  if (!tramos.length) return <SinDatos>Esta propuesta no lleva hoja de ruta por tramos.</SinDatos>;
  return (
    <div className="flex flex-col gap-4 px-4">
      {copia.plazo_meses ? (
        <p className="text-sm text-secundario">Plazo máximo: {Number(copia.plazo_meses)} meses desde la firma.</p>
      ) : null}
      {tramos.map((t) => (
        <div key={t.tramo}>
          <p className="text-sm font-medium text-titular">
            Tramo {t.tramo} · {t.nombre}
            <span className="text-xs text-metadato">
              {" "}
              · {t.inicio ? fecha(t.inicio) : "—"} a {t.fin ? fecha(t.fin) : "—"}
            </span>
          </p>
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {(t.hitos ?? []).map((h) => (
              <li key={`${h.titulo}-${h.fecha}`} className="text-sm text-cuerpo">
                {h.titulo}
                <span className="text-xs text-metadato">
                  {" "}
                  · {h.al_entrar ? "cumplido al entrar" : h.fecha ? fecha(h.fecha) : "sin fecha"}
                </span>
                {h.criterio && h.criterio !== h.titulo ? <span className="block text-xs text-secundario">{h.criterio}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

async function Firma({ propuesta, slug, personaId }: { propuesta: VersionLeida; slug: string; personaId: string | null }) {
  const [firmas, persona] = await Promise.all([leerFirmasAcuerdo(propuesta.id), personaActual()]);
  const faltan = faltanPorFirmar(propuesta.copia.firmantes, firmas);
  const yaFirme = firmas.some((f) => f.parte === "fundadora" && f.profile_id === personaId);
  const mio = persona ? nombrePersona(persona) : null;
  return (
    <section className="flex flex-col gap-4" aria-label="Firma del Acuerdo">
      <h3 className="text-sm font-semibold text-titular">Firma</h3>
      {firmas.length ? <ListaFirmas firmas={firmas} faltan={faltan} /> : null}
      {yaFirme || !faltan.length ? (
        <p className="text-sm text-cuerpo">
          {faltan.length
            ? "Tu firma está hecha. Faltan las demás personas, cada una desde su cuenta."
            : "Ya está firmado de vuestra parte. Falta la firma de Inception Woman Lab."}
        </p>
      ) : (
        <FirmarPropuesta version={propuesta.id} slug={slug} nombres={faltan} mio={mio && faltan.includes(mio) ? mio : null} />
      )}
    </section>
  );
}

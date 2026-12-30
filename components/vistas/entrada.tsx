import Link from "next/link";
import { Bloque, Metadato, TituloBloque } from "@/components/ui/primitivas";
import { Estado } from "@/components/ui/estado";
import { ConfirmarSituacion, DecirSituacion, DescartarPreseleccionada, MentorPrincipal } from "@/components/formularios/entrada";
import { estadioYPrograma, type Estadio } from "@/lib/estadios";
import { RUTA_PROPUESTA } from "@/lib/anexo-versiones";
import { siguientePasoEntrada } from "@/lib/entrada";
import { describirSituacion, type DatosSocietarios } from "@/lib/societario";
import type { FichaEntrada, leerEntrada } from "@/lib/datos/entrada";
import { ESTADIOS } from "@/lib/estadios";
import { DECISIONES } from "@/lib/comite";
import { fecha } from "@/lib/utils";
import { EnviarMensajeDescarte } from "@/components/formularios/correo";
import { ADJUNTO, nombreArchivo } from "@/lib/adjuntos-candidatura";
import { BotonAbrir } from "@/components/formularios/expediente";

interface CompaniaEnEntrada extends Partial<DatosSocietarios> {
  id: string;
  name: string;
  slug: string;
  entry_state: string | null;
  situacion_confirmada_at: string | null;
}

/** La situación, como dato, con si IWL la ha confirmado */
function LineaSituacion({ compania }: { compania: CompaniaEnEntrada }) {
  const dicha = describirSituacion(compania);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span className="text-metadato">Situación societaria</span>
      <span className="text-titular">{dicha ?? "Sin decir todavía"}</span>
      {dicha ? (
        compania.situacion_confirmada_at ? (
          <Estado valor="hecho" rotulo="Confirmada" />
        ) : (
          <Estado valor="pendiente" rotulo="Por confirmar" />
        )
      ) : null}
    </div>
  );
}

/**
 * Lo que ve la fundadora mientras está preseleccionada.
 *
 * Mi compañía abre con la situación societaria si nadie la ha dicho: de
 * ella dependen sus puntos societarios, quién firma el Acuerdo y el hito
 * de constituir la sociedad. Dicha, el bloque dice el siguiente paso.
 */
export function EntradaFundadora({
  compania,
  propuesta,
}: {
  compania: CompaniaEnEntrada;
  /** Propuesto, comentado o aceptado; «en_revision» si IWL prepara otra */
  propuesta?: string | null;
}) {
  const estadio = compania.entry_state as Estadio | null;

  if (!compania.situacion_societaria) {
    return (
      <Bloque className="mb-8">
        <TituloBloque accion={<Metadato>Lo primero</Metadato>}>¿Desde dónde partís?</TituloBloque>
        <div className="flex flex-col gap-4 px-5 py-4">
          <p className="text-sm text-secundario">
            Bienvenida a la plataforma. Antes de nada, dinos si {compania.name} ya tiene sociedad,
            si está en constitución o si todavía no la hay. No hace falta tener sociedad para
            empezar: de esto depende qué documentación societaria tiene sentido pedirte y quién
            firmará el Acuerdo. IWL lo confirmará contigo.
          </p>
          <DecirSituacion companyId={compania.id} />
        </div>
      </Bloque>
    );
  }

  return (
    <Bloque className="mb-8">
      <TituloBloque accion={<Metadato>{estadio ? estadioYPrograma(estadio) : "Preseleccionada"}</Metadato>}>
        Preseleccionada
      </TituloBloque>
      <div className="flex flex-col gap-3 px-5 py-4">
        {propuesta === "propuesto" || propuesta === "comentado" ? (
          <p className="text-sm text-titular">
            Inception Woman Lab te ha propuesto el Acuerdo.{" "}
            <Link href={RUTA_PROPUESTA} className="enlace text-acento-texto">
              Lee la propuesta
            </Link>{" "}
            para comentarla y aceptarla.
          </p>
        ) : propuesta === "en_revision" ? (
          <p className="text-sm text-cuerpo">
            Inception Woman Lab está preparando una propuesta nueva del Acuerdo. La última la tienes{" "}
            <Link href={RUTA_PROPUESTA} className="enlace text-acento-texto">
              en «Propuesta de Acuerdo»
            </Link>
            .
          </p>
        ) : propuesta === "aceptado" ? (
          <p className="text-sm text-cuerpo">
            Has aceptado la propuesta de Acuerdo. Falta firmarla con IWL.{" "}
            <Link href={RUTA_PROPUESTA} className="enlace text-acento-texto">
              Ver cómo va
            </Link>
          </p>
        ) : (
          <p className="text-sm text-cuerpo">{siguientePasoEntrada(estadio)}</p>
        )}
        <LineaSituacion compania={compania} />
      </div>
    </Bloque>
  );
}

/** Lo que falta para el comité de selección, en una frase */
function textoPendientes(pendientes: number | null, estadio: Estadio | null): string {
  const que = estadio === "idea" ? "del diagnóstico" : "obligatorios del due diligence";
  if (pendientes === null) return "";
  if (pendientes === 0) return `Lo que pide el comité está completo: nada ${que} sin revisar.`;
  return pendientes === 1 ? `Falta 1 punto ${que} por revisar.` : `Faltan ${pendientes} puntos ${que} por revisar.`;
}

/**
 * Lo que ve IWL de una preseleccionada (REVISION, 23 dic): situación por
 * confirmar, mentor principal, cómo va su comité de selección y, para
 * dirección, «Descartar». Todavía no es compañía de la cohorte: no está en
 * la Cartera ni cuenta en ninguna media.
 *
 * El acta de selección se redacta y se firma en su candidatura, junto a la
 * de preselección: aquí se dice cómo va y se lleva allí.
 */
export function EntradaIwl({
  compania,
  entrada,
  esDireccion,
  archivada,
  mentor = null,
  mentores = [],
}: {
  compania: CompaniaEnEntrada;
  entrada: Awaited<ReturnType<typeof leerEntrada>>;
  esDireccion: boolean;
  archivada: boolean;
  mentor?: { id: string; nombre: string } | null;
  mentores?: { id: string; nombre: string }[];
}) {
  const estadio = compania.entry_state as Estadio | null;
  const { seleccion, pendientes, candidatura } = entrada;
  const descarte = candidatura?.descarte ?? null;
  const descartada = Boolean(descarte) || archivada;
  const comite = candidatura ? `/embudo/${candidatura.id}#comite` : null;

  return (
    <Bloque id="situacion" className="mb-8 scroll-mt-48">
      <TituloBloque accion={<Metadato>{estadio ? estadioYPrograma(estadio) : "Sin estadio"}</Metadato>}>
        {descartada ? "Descartada" : "Preseleccionada"}
      </TituloBloque>
      <div className="flex flex-col gap-4 px-5 py-4">
        <p className="text-sm text-secundario">
          Todavía no es compañía de la cohorte: no está en la Cartera ni cuenta en ninguna media.
          {candidatura ? (
            <>
              {" "}
              <Link href={`/embudo/${candidatura.id}`} className="enlace text-acento-texto">
                Ver su candidatura
              </Link>
            </>
          ) : null}
        </p>

        <div className="flex flex-col gap-2">
          <LineaSituacion compania={compania} />
          {!compania.situacion_societaria ? (
            <p className="text-xs text-metadato">
              Es lo primero que se le pregunta al entrar. Si la sabes, la puedes poner tú en la ficha.
            </p>
          ) : !compania.situacion_confirmada_at ? (
            <ConfirmarSituacion companyId={compania.id} />
          ) : null}
        </div>

        <div className="border-t border-filete pt-4">
          <MentorPrincipal
            companyId={compania.id}
            actual={mentor}
            mentores={mentores}
            puedeCambiar={esDireccion && !descartada}
          />
        </div>

        <div id="seleccion" className="flex scroll-mt-48 flex-col gap-2 border-t border-filete pt-4 text-sm">
          <p className="font-medium text-titular">Comité de selección</p>
          {descarte ? (
            <>
              <p className="text-titular">
                {seleccion?.decision === "no_entra" && seleccion.cerrada ? "No entra" : "Descartada"}
                {descarte.cuando ? <span className="text-metadato"> · {fecha(descarte.cuando)}</span> : null}
              </p>
              <p className="whitespace-pre-wrap text-secundario">{descarte.motivo}</p>
              {descarte.mensajeApuntado ? null : candidatura?.correo && seleccion?.decision === "no_entra" && seleccion.cerrada ? (
                <div>
                  <EnviarMensajeDescarte origen="acta" id={seleccion.actaId} />
                </div>
              ) : candidatura?.correo && descarte.mensaje ? (
                <div>
                  <EnviarMensajeDescarte origen="descarte" id={candidatura.id} />
                </div>
              ) : null}
            </>
          ) : !seleccion ? (
            <>
              <p className="text-secundario">Sin convocar. {textoPendientes(pendientes, estadio)}</p>
              {comite && (pendientes === 0 || esDireccion) ? (
                <p>
                  <Link href={comite} className="enlace text-acento-texto">
                    Convocar el comité de selección
                  </Link>
                  {pendientes ? <span className="text-xs text-metadato"> · con lo que falta, solo dirección y con motivo</span> : null}
                </p>
              ) : (
                <p className="text-xs text-metadato">Con lo que falta, el comité de selección lo convoca dirección.</p>
              )}
            </>
          ) : !seleccion.cerrada ? (
            <p className="text-secundario">
              Convocado el {fecha(seleccion.fecha)}: falta que lo firmen todos.{" "}
              {comite ? (
                <Link href={comite} className="enlace text-acento-texto">
                  Ver el acta
                </Link>
              ) : null}
            </p>
          ) : (
            <>
              <p className="text-titular">
                Entra<span className="text-metadato"> · acta firmada · {fecha(seleccion.fecha)}</span>
              </p>
              <p className="text-sm">
                Siguiente: el Acuerdo.{" "}
                <Link href={`/cartera/${compania.slug}/programa`} className="enlace text-acento-texto">
                  Prepararlo y proponérselo en Programa
                </Link>
              </p>
            </>
          )}
          {seleccion && seleccion.faltaban > 0 && !descarte ? (
            <p className="text-xs text-secundario">
              Se convocó con {seleccion.faltaban === 1 ? "1 punto" : `${seleccion.faltaban} puntos`} sin validar:{" "}
              {seleccion.advertencia}
            </p>
          ) : null}
        </div>

        {esDireccion && !descartada && candidatura ? (
          <div id="descartar" className="-mx-5 -mb-4 scroll-mt-48">
            <DescartarPreseleccionada
              candidaturaId={candidatura.id}
              contacto={candidatura.contacto}
              startup={compania.name}
            />
          </div>
        ) : null}
      </div>
    </Bloque>
  );
}

/**
 * Lo que el mentor ve de la candidatura mientras está preseleccionada
 * (REVISION, 23 nov): lo que presentó ella y el resultado del
 * comité con el estadio confirmado. Ni las notas de las reuniones, ni la
 * deliberación, ni el due diligence: eso sigue siendo de IWL.
 */
export function FichaEntradaMentor({ ficha }: { ficha: FichaEntrada }) {
  const sector = ficha.sector === "Otro" && ficha.sector_otro ? ficha.sector_otro : ficha.sector;
  return (
    <Bloque id="ficha-entrada" className="mb-8 scroll-mt-48">
      <TituloBloque accion={<Metadato>Lo que presentó</Metadato>}>Ficha de entrada</TituloBloque>
      <dl className="grid gap-x-6 gap-y-3 px-5 py-4 text-sm sm:grid-cols-2">
        {ficha.one_liner ? (
          <div className="sm:col-span-2">
            <dt className="text-metadato">Qué hacen</dt>
            <dd className="text-titular">{ficha.one_liner}</dd>
          </div>
        ) : null}
        <div>
          <dt className="text-metadato">Sector</dt>
          <dd className="text-titular">{sector ?? "Sin decir"}</dd>
        </div>
        <div>
          <dt className="text-metadato">Estadio que declaró</dt>
          <dd className="text-titular">{ficha.estadio_declarado ? ESTADIOS[ficha.estadio_declarado] : "Sin declarar"}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-metadato">Socios</dt>
          <dd className="text-titular">
            {ficha.socios.length
              ? ficha.socios.map((x) => `${x.nombre} (${x.pct} %${x.mujer ? ", mujer" : ""})`).join(" · ")
              : "Sin decir"}
          </dd>
        </div>
        <div>
          <dt className="text-metadato">Prueba del estadio</dt>
          <dd className="flex flex-wrap gap-2 text-titular">
            {ficha.demo ? <BotonAbrir enlaceId={ficha.demo.id}>Demo en {ficha.demo.dominio.replace(/^www\./, "")}</BotonAbrir> : null}
            {ficha.prueba && ficha.prueba_id ? (
              <BotonAbrir documentoId={ficha.prueba_id}>{nombreArchivo(ficha.prueba)}</BotonAbrir>
            ) : (
              (ficha.prueba ?? (ficha.demo ? null : "No adjuntó"))
            )}
          </dd>
        </div>
        {ficha.adjuntos.map((a) => (
          <div key={a.id}>
            <dt className="text-metadato">{ADJUNTO[a.tipo]}</dt>
            <dd className="text-titular [overflow-wrap:anywhere]">
              <BotonAbrir documentoId={a.id}>{nombreArchivo(a.nombre)}</BotonAbrir>
            </dd>
          </div>
        ))}
        <div>
          <dt className="text-metadato">Comité</dt>
          <dd className="text-titular">
            {ficha.comite
              ? `${DECISIONES[ficha.comite.decision as keyof typeof DECISIONES] ?? ficha.comite.decision} el ${fecha(ficha.comite.fecha)}${
                  ficha.comite.estadio ? ` · estadio confirmado: ${ESTADIOS[ficha.comite.estadio]}` : ""
                }`
              : "Sin acta cerrada"}
          </dd>
        </div>
      </dl>
    </Bloque>
  );
}

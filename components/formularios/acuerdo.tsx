"use client";

import { useState } from "react";
import { VistaPrevia } from "@/components/formularios/nda-iwl";
import { erroresPlantillaAcuerdo } from "@/lib/acuerdo-texto";
import { faltanMarcas } from "@/lib/nda-formato";
import { firmarAnexo } from "@/lib/acciones/programa";
import {
  aceptarAnexo,
  comentarAnexo,
  contrafirmarPropuesta,
  firmarPropuesta,
  guardarPlantillaAcuerdo,
  firmarAcuerdo,
  cambiarEstadio,
  proponerAnexo,
  responderComentarioAnexo,
  volverABorrador,
} from "@/lib/acciones/acuerdo";
import { CamposFirmantes } from "@/components/formularios/situacion";
import { AreaTexto, Boton, Campo, Desplegable, Formulario, Seleccion, Texto } from "@/components/ui/formulario";
import type { Situacion } from "@/lib/societario";
import { ESTADIOS, PROGRAMAS, programaDe, type Estadio } from "@/lib/estadios";
import { fueraDeHorquilla, textoHorquilla, type Horquilla } from "@/lib/entrada";
import { equity as textoEquity } from "@/lib/utils";

/**
 * Proponerle el Acuerdo: el Anexo en borrador, más quién firma.
 *
 * Con la horquilla de su vía fijada, se enseña como referencia y, si el
 * equity se sale, pide el motivo. Sin sociedad, pide la fecha prevista de
 * «Constituir la sociedad»: el equity queda comprometido hasta entonces.
 */
export function ProponerAnexo({
  id,
  slug,
  situacion,
  fundadoras,
  horquilla,
  estadio,
  equity,
  fechaHito,
}: {
  id: string;
  slug: string;
  situacion: Situacion | null;
  fundadoras: string;
  horquilla: Horquilla | null;
  estadio: Estadio | null;
  equity: number | null;
  fechaHito: string | null;
}) {
  const sinSociedad = situacion === "sin_constituir" || situacion === "en_constitucion";
  const fuera = fueraDeHorquilla(equity, horquilla);
  return (
    <Desplegable titulo="Proponerle el Acuerdo">
      <Formulario accion={proponerAnexo} className="gap-4">
        {(r) => (
          <>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="slug" value={slug} />
            <p className="text-xs text-secundario">
              Lo verá en Mi compañía, con estas cifras, para comentarlo y aceptarlo. Mientras
              esté propuesto no se edita: para cambiarlo, se devuelve a borrador.
            </p>
            {horquilla ? (
              <p className="text-sm text-cuerpo">
                La horquilla de equity de {estadio ? ESTADIOS[estadio] : "su estadio"} es{" "}
                {textoHorquilla(horquilla)}.{" "}
                {equity === null
                  ? "Este Anexo no tiene equity todavía."
                  : fuera
                    ? `Este propone el ${textoEquity(equity)}: se sale, y hay que decir por qué.`
                    : `Este propone el ${textoEquity(equity)}.`}
              </p>
            ) : null}
            {fuera ? (
              <Campo
                etiqueta="Por qué se sale de la horquilla"
                ayuda="Queda en el registro con la propuesta"
                obligatorio
                error={r.ok ? undefined : r.campos?.equity_fuera_motivo}
              >
                <AreaTexto name="equity_fuera_motivo" rows={2} required />
              </Campo>
            ) : null}
            {sinSociedad ? (
              <Campo
                etiqueta="Constituir la sociedad, prevista para"
                ayuda="Sin sociedad, el equity queda comprometido y se materializa al constituirla. Es el primer hito del Anexo"
                obligatorio
                error={r.ok ? undefined : r.campos?.constitucion_prevista}
              >
                <Texto type="date" name="constitucion_prevista" defaultValue={fechaHito ?? ""} required className="w-48" />
              </Campo>
            ) : null}
            {situacion ? (
              <CamposFirmantes situacion={situacion} fundadoras={fundadoras} errores={r.ok ? undefined : r.campos} />
            ) : (
              <p className="text-sm text-cuerpo">
                Falta la situación societaria: de ella depende quién firma.
              </p>
            )}
            <div>
              <Boton disabled={!situacion}>Proponerle el Acuerdo</Boton>
            </div>
          </>
        )}
      </Formulario>
    </Desplegable>
  );
}

export function VolverABorrador({ id, slug, aceptado }: { id: string; slug: string; aceptado: boolean }) {
  return (
    <Formulario accion={volverABorrador} className="gap-2">
      {() => (
        <>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="slug" value={slug} />
          <p className="text-xs text-metadato">
            {aceptado
              ? "Para cambiar algo, vuelve a borrador: su aceptación se pierde y tendrá que aceptar la propuesta nueva. Mientras, sigue viendo esta."
              : "Para cambiar algo, vuelve a borrador y propónselo otra vez. Mientras, ella sigue viendo esta, y en la nueva verá qué ha cambiado."}
          </p>
          <div>
            <Boton variante="secundario">Volver a borrador para cambiarlo</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

export function ComentarAnexo({ annexId, companyId, slug }: { annexId: string; companyId: string; slug: string }) {
  return (
    <Formulario accion={comentarAnexo} className="gap-3">
      {(r) => (
        <>
          <input type="hidden" name="annex_id" value={annexId} />
          <input type="hidden" name="company_id" value={companyId} />
          <input type="hidden" name="slug" value={slug} />
          <Campo
            etiqueta="Comentar la propuesta"
            ayuda="Si algo no te encaja o no lo entiendes, dínoslo antes de aceptarla"
            error={r.ok ? undefined : r.campos?.texto}
          >
            <AreaTexto name="texto" rows={3} />
          </Campo>
          <div>
            <Boton variante="secundario">Enviar el comentario</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

export function ResponderComentarioAnexo({ id, slug }: { id: string; slug: string }) {
  return (
    <Formulario accion={responderComentarioAnexo} className="gap-2">
      {(r) => (
        <>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="slug" value={slug} />
          <Campo etiqueta="Respuesta" error={r.ok ? undefined : r.campos?.respuesta}>
            <AreaTexto name="respuesta" rows={2} />
          </Campo>
          <div>
            <Boton variante="secundario">Responder</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/** Acepta la propuesta que tiene delante, y no otra: por eso lleva su versión */
export function AceptarAnexo({ id, version, slug }: { id: string; version: string; slug: string }) {
  return (
    <Formulario accion={aceptarAnexo} className="gap-2">
      {() => (
        <>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="version" value={version} />
          <input type="hidden" name="slug" value={slug} />
          <div>
            <Boton>Aceptar la propuesta</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

function EtapaYPerfil({ campos }: { campos?: Record<string, string> }) {
  return (
    <>
      <Campo etiqueta="Etapa de inversión" obligatorio error={campos?.stage}>
        <Seleccion name="stage" defaultValue="pre_semilla">
          <option value="pre_semilla">Pre-semilla</option>
          <option value="semilla">Semilla</option>
          <option value="serie_a">Serie A</option>
        </Seleccion>
      </Campo>
      <Campo etiqueta="Perfil técnico" obligatorio error={campos?.tech_profile}>
        <Seleccion name="tech_profile" defaultValue="software">
          <option value="software">Software</option>
          <option value="software_ia">Software con IA</option>
          <option value="hardware">Hardware</option>
        </Seleccion>
      </Campo>
    </>
  );
}

/**
 * Firma ella lo que aceptó. Si firman varias personas, cada una desde su
 * cuenta: dice quién es, y los nombres son los de la propuesta.
 */
export function FirmarPropuesta({
  version,
  slug,
  nombres,
  mio,
}: {
  version: string;
  slug: string;
  /** Quienes faltan por firmar */
  nombres: string[];
  /** El suyo, si coincide con el de su cuenta */
  mio: string | null;
}) {
  return (
    <Formulario accion={firmarPropuesta} className="gap-4">
      {(r) => (
        <>
          <input type="hidden" name="version" value={version} />
          <input type="hidden" name="slug" value={slug} />
          <div className="grid gap-4 sm:grid-cols-2">
            {nombres.length === 1 ? (
              <div>
                <input type="hidden" name="nombre" value={nombres[0]} />
                <p className="text-xs text-metadato">Firma</p>
                <p className="mt-1 text-sm text-titular">{nombres[0]}</p>
              </div>
            ) : (
              <Campo etiqueta="Quién eres" ayuda="Cada persona firma desde su cuenta" obligatorio error={r.ok ? undefined : r.campos?.nombre}>
                <Seleccion name="nombre" required defaultValue={mio ?? ""}>
                  <option value="">Elige…</option>
                  {nombres.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </Seleccion>
              </Campo>
            )}
            <Campo etiqueta="Tu DNI, NIE o pasaporte" obligatorio error={r.ok ? undefined : r.campos?.documento}>
              <Texto name="documento" required autoComplete="off" />
            </Campo>
          </div>
          <label className="flex items-start gap-3 text-sm text-titular">
            <input type="checkbox" name="acepto" value="si" required className="mt-1 size-4" />
            <span>He leído el Acuerdo, el Anexo y la hoja de ruta, y los firmo.</span>
          </label>
          <p className="text-xs text-metadato">
            Quedan registrados tu nombre y tu documento, la fecha y la hora, tu dirección IP, tu navegador y la huella de
            lo que firmas. Después firma IWL.
          </p>
          <div>
            <Boton>Firmar el Acuerdo</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/** Firma IWL, con la cuenta elegida en Programa */
export function ContrafirmarPropuesta({ version, slug, como }: { version: string; slug: string; como: string }) {
  return (
    <Formulario accion={contrafirmarPropuesta} className="gap-4">
      {(r) => (
        <>
          <input type="hidden" name="version" value={version} />
          <input type="hidden" name="slug" value={slug} />
          <p className="text-xs text-secundario">
            Al firmar, la compañía pasa a incubación y entra en la cartera, con sus KPI. Su hoja de ruta queda viva:
            empieza su primer tramo y cuenta el plazo.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <EtapaYPerfil campos={r.ok ? undefined : r.campos} />
          </div>
          <div>
            <Boton>Contrafirmar el Acuerdo</Boton>
          </div>
          <p className="text-xs text-metadato">
            Firmas por Inception Woman Lab como {como}. Quedan registrados la fecha y la hora, tu dirección IP y tu
            navegador.
          </p>
        </>
      )}
    </Formulario>
  );
}

/** La plantilla del Acuerdo, con el mismo editor que la del NDA y la del mentor */
export function PlantillaAcuerdoEditor({ vigente }: { vigente: string }) {
  const [texto, setTexto] = useState(vigente);
  const problemas = [faltanMarcas(texto), ...erroresPlantillaAcuerdo(texto)].filter((p): p is string => !!p);
  return (
    <Formulario accion={guardarPlantillaAcuerdo} className="px-4 py-4">
      {(r) => (
        <>
          <Campo
            etiqueta="Texto del Acuerdo de incorporación"
            ayuda="Sin el Anexo: lo pone la plataforma. Pega el .md abierto como texto, con sus marcas. Guardarlo crea una versión nueva."
            error={r.ok ? undefined : r.campos?.texto}
          >
            <AreaTexto name="texto" rows={14} defaultValue={vigente} onChange={(e) => setTexto(e.currentTarget.value)} />
          </Campo>
          {texto.trim() ? (
            <section aria-label="Vista previa del Acuerdo de incorporación" className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-titular">Vista previa, antes de guardar</h3>
              <VistaPrevia problemas={problemas} texto={texto} />
            </section>
          ) : null}
          <div>
            <Boton>Guardar como versión nueva</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/**
 * Firmar el Acuerdo y su Anexo aceptado. Pasa la compañía a incubación:
 * fija etapa y perfil, y crea sus KPI. La hoja de ruta ya se preparó
 * con el Anexo (REVISION, 22 nov): al firmar queda viva y abre su primer
 * tramo.
 */
export function FirmarAcuerdoCompania({
  companyId,
  slug,
  titulo = "Firmar el Acuerdo y el Anexo",
}: {
  companyId: string;
  slug: string;
  titulo?: string;
}) {
  return (
    <Desplegable titulo={titulo}>
      <Formulario accion={firmarAcuerdo} className="gap-4">
        {(r) => (
          <>
            <input type="hidden" name="company_id" value={companyId} />
            <input type="hidden" name="slug" value={slug} />
            <p className="text-xs text-secundario">
              La compañía pasa a incubación y entra en la cartera, con sus KPI. Su hoja de ruta, la que va en el
              Anexo, queda viva: empieza su primer tramo y cuenta el plazo.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <EtapaYPerfil campos={r.ok ? undefined : r.campos} />
              <Campo etiqueta="Firmado el" obligatorio error={r.ok ? undefined : r.campos?.firmado_on}>
                <Texto type="date" name="firmado_on" required />
              </Campo>
            </div>
            <div>
              <Boton>Firmar el Acuerdo</Boton>
            </div>
          </>
        )}
      </Formulario>
    </Desplegable>
  );
}

export function CambiarEstadio({
  companyId,
  slug,
  opciones,
  fijar = false,
}: {
  companyId: string;
  slug: string;
  /** Los que quedan por encima del suyo: el estadio no baja */
  opciones: Estadio[];
  /** Todavía no tiene ninguno: una ficha antigua */
  fijar?: boolean;
}) {
  return (
    <Desplegable titulo={fijar ? "Fijar el estadio" : "Cambiar el estadio"}>
      <Formulario accion={cambiarEstadio} className="gap-3">
        {(r) => (
          <>
            <input type="hidden" name="company_id" value={companyId} />
            <input type="hidden" name="slug" value={slug} />
            <p className="text-xs text-secundario">
              {fijar
                ? "En qué punto está hoy. Después solo cambia hacia arriba, así que elige bien. Queda en el registro y se avisa a su mentor principal."
                : "Solo hacia arriba, cuando el proyecto ha avanzado: no tiene vuelta atrás. Queda en el registro y se avisa a su mentor principal. Si sale de idea, lo que estaba por construir pasa a por entregar."}
            </p>
            <Campo etiqueta={fijar ? "Estadio" : "Pasa a"} obligatorio error={r.ok ? undefined : r.campos?.estadio}>
              <Seleccion name="estadio" defaultValue="" required>
                <option value="">Elige…</option>
                {opciones.map((e) => (
                  <option key={e} value={e}>
                    {ESTADIOS[e]} · {PROGRAMAS[programaDe(e)!]}
                  </option>
                ))}
              </Seleccion>
            </Campo>
            <Campo etiqueta="Motivo" obligatorio error={r.ok ? undefined : r.campos?.motivo}>
              <AreaTexto name="motivo" rows={3} required />
            </Campo>
            <div>
              <Boton>{fijar ? "Fijar el estadio" : "Cambiar el estadio"}</Boton>
            </div>
          </>
        )}
      </Formulario>
    </Desplegable>
  );
}

/** Firmar un Anexo que ella ya aceptó, en una compañía que está en incubación */
export function FirmarAnexoAceptado({ id, slug }: { id: string; slug: string }) {
  const hoy = new Date().toISOString().slice(0, 10);
  return (
    <Formulario accion={firmarAnexo} className="gap-3">
      {(r) => (
        <>
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="id" value={id} />
          <Campo
            etiqueta="Fecha de la firma"
            ayuda="Al firmar, las horas, el dinero y el equity quedan congelados"
            error={r.ok ? undefined : r.campos?.signed_on}
          >
            <Texto name="signed_on" type="date" required defaultValue={hoy} className="w-48" />
          </Campo>
          <div>
            <Boton>Firmar el Anexo</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

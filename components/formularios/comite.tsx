"use client";

import { useState } from "react";
import { regenerarPdfActa, borrarActa, firmarActa, guardarComiteDefecto, redactarActa, redactarActaSeleccion } from "@/lib/acciones/comite";
import { DECISIONES_PRESELECCION, DECISIONES_SELECCION, mensajeDescarte, textoFaltan, type DecisionPreseleccion, type DecisionSeleccion } from "@/lib/comite";
import { CampoMensajeDescarte } from "@/components/formularios/mensaje-descarte";
import { mensajeDescartePreseleccionada } from "@/lib/entrada";
import { Estado } from "@/components/ui/estado";
import { ESTADIOS, PROGRAMAS, programaDe, type Estadio } from "@/lib/estadios";
import {
  AreaTexto,
  Boton,
  Campo,
  Desplegable,
  Formulario,
  Seleccion,
  Texto,
} from "@/components/ui/formulario";

interface Persona {
  id: string;
  nombre: string;
}

/** Quién forma el comité: una casilla por persona de IWL */
function Miembros({ personas, marcados }: { personas: Persona[]; marcados: string[] }) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="cifra mb-1 text-xs uppercase tracking-wide text-metadato">Comité</legend>
      {personas.map((p) => (
        <label key={p.id} className="flex items-center gap-2 text-sm text-titular">
          <input type="checkbox" name="miembros" value={p.id} defaultChecked={marcados.includes(p.id)} className="size-4" />
          {p.nombre}
        </label>
      ))}
    </fieldset>
  );
}

/**
 * Redactar el acta. Lo que pide cambia con la decisión: la vía si sigue,
 * la fecha de revisión si se aplaza, el motivo y el mensaje si se descarta.
 * Nadie la puede editar después de la primera firma.
 */
export function RedactarActa({
  candidaturaId,
  personas,
  porDefecto,
  estadioPropuesto,
  contacto,
  startup,
  mentores = [],
}: {
  candidaturaId: string;
  personas: Persona[];
  /** Entre quién se elige el mentor principal, si se preselecciona */
  mentores?: Persona[];
  porDefecto: string[];
  /** El que declaró ella: el comité lo confirma o lo cambia */
  estadioPropuesto: Estadio | null;
  contacto: string;
  startup: string;
}) {
  const [decision, setDecision] = useState<DecisionPreseleccion | "">("");
  const [estadio, setEstadio] = useState<Estadio | "">(estadioPropuesto ?? "");
  const [puedeVolver, setPuedeVolver] = useState(true);

  return (
    <Desplegable titulo="Redactar el acta del comité de preselección">
      <Formulario accion={redactarActa} className="gap-4 px-4 pb-4">
        {(r) => {
          const e = (n: string) => (r.ok ? undefined : r.campos?.[n]);
          return (
            <>
              <input type="hidden" name="candidatura_id" value={candidaturaId} />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Campo etiqueta="Fecha del comité" obligatorio error={e("fecha")}>
                  <Texto type="date" name="fecha" required defaultValue={new Date().toISOString().slice(0, 10)} />
                </Campo>
                <Campo etiqueta="Decisión" obligatorio error={e("decision")}>
                  <Seleccion
                    name="decision"
                    value={decision}
                    onChange={(ev) => setDecision(ev.currentTarget.value as DecisionPreseleccion | "")}
                    required
                  >
                    <option value="">Elige…</option>
                    {Object.entries(DECISIONES_PRESELECCION).map(([v, n]) => (
                      <option key={v} value={v}>
                        {n}
                      </option>
                    ))}
                  </Seleccion>
                </Campo>
              </div>

              <Miembros personas={personas} marcados={porDefecto} />
              {e("miembros") ? <p className="text-xs text-mal">{e("miembros")}</p> : null}

              <Campo etiqueta="Resumen" obligatorio error={e("resumen")} ayuda="Qué se valoró. Es lo que firma cada miembro">
                <AreaTexto name="resumen" rows={4} required />
              </Campo>

              {decision === "preseleccionada" ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Campo
                    etiqueta="Estadio"
                    obligatorio
                    error={e("estadio")}
                    ayuda={
                      estadio
                        ? `Programa: ${PROGRAMAS[programaDe(estadio)!]}${estadioPropuesto ? ` · ella declaró ${ESTADIOS[estadioPropuesto]}` : ""}`
                        : "Sin estadio declarado: elígelo"
                    }
                  >
                    <Seleccion
                      name="estadio"
                      value={estadio}
                      onChange={(ev) => setEstadio(ev.currentTarget.value as Estadio | "")}
                      required
                    >
                      <option value="">Elige…</option>
                      {Object.entries(ESTADIOS).map(([v, n]) => (
                        <option key={v} value={v}>
                          {n}
                        </option>
                      ))}
                    </Seleccion>
                  </Campo>
                  <Campo
                    etiqueta="Mentor principal"
                    error={e("mentor_principal_id")}
                    ayuda="Entra con la compañía: verifica su lista y prepara la hoja de ruta. Solo salen los que tienen su Acuerdo firmado por las dos partes"
                  >
                    <Seleccion name="mentor_principal_id" defaultValue="">
                      <option value="">Sin asignar todavía</option>
                      {mentores.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nombre}
                        </option>
                      ))}
                    </Seleccion>
                  </Campo>
                  {estadioPropuesto && estadio && estadio !== estadioPropuesto ? (
                    <Campo etiqueta="Por qué otro estadio" obligatorio error={e("estadio_motivo")}>
                      <AreaTexto name="estadio_motivo" rows={2} required />
                    </Campo>
                  ) : null}
                </div>
              ) : null}

              {decision === "aplazada" ? (
                <Campo etiqueta="Se vuelve a mirar el" obligatorio error={e("revision_on")} ayuda="Ese día te avisa">
                  <Texto type="date" name="revision_on" required />
                </Campo>
              ) : null}

              {decision === "descartada" || decision === "aplazada" ? (
                <Campo etiqueta="Motivo" obligatorio={decision === "descartada"} error={e("motivo")}>
                  <AreaTexto name="motivo" rows={2} required={decision === "descartada"} />
                </Campo>
              ) : null}

              {decision === "descartada" ? (
                <>
                  <label className="flex items-center gap-2 text-sm text-titular">
                    <input
                      type="checkbox"
                      name="puede_volver"
                      value="si"
                      checked={puedeVolver}
                      onChange={(ev) => setPuedeVolver(ev.currentTarget.checked)}
                      className="size-4"
                    />
                    Puede volver a presentarse
                  </label>
                  <CampoMensajeDescarte
                    key={String(puedeVolver)}
                    inicial={mensajeDescarte(contacto, startup, puedeVolver)}
                    startup={startup}
                    ayuda="Claro, con el motivo si es objetivo. Le llega por correo cuando el acta la firman todos"
                    error={e("mensaje")}
                  />
                </>
              ) : null}

              <div>
                <Boton variante="secundario">Guardar el acta para firmar</Boton>
              </div>
            </>
          );
        }}
      </Formulario>
    </Desplegable>
  );
}

/**
 * Redactar el acta del comité de selección (REVISION, 23 y 24 dic): «entra»
 * o «no entra». El comité sale marcado con quien firmó la preselección,
 * y se cambia si hace falta.
 *
 * Con algo sin validar, solo dirección lo convoca: ve la advertencia y
 * escribe por qué se celebra igual. Al equipo se le dice y no se le da un
 * formulario que la base va a rechazar.
 */
export function RedactarActaSeleccion({
  candidaturaId,
  personas,
  marcados,
  pendientes,
  diagnostico,
  esDireccion,
  contacto,
  startup,
}: {
  candidaturaId: string;
  personas: Persona[];
  /** Los de su comité de preselección; si no hay, el comité por defecto */
  marcados: string[];
  /** Lo que falta por validar hoy: el mismo número que pondrá la base */
  pendientes: number;
  /** En idea cuenta el diagnóstico, no el due diligence */
  diagnostico: boolean;
  esDireccion: boolean;
  contacto: string;
  startup: string;
}) {
  const [decision, setDecision] = useState<DecisionSeleccion | "">("");

  if (pendientes > 0 && !esDireccion) {
    return (
      <p className="flex flex-wrap items-center gap-2 border-t border-filete px-5 py-3 text-sm text-secundario">
        <Estado valor="atencion" rotulo={textoFaltan(pendientes, diagnostico)} />
        Con lo que falta, el comité de selección lo convoca dirección.
      </p>
    );
  }

  return (
    <Desplegable titulo="Convocar el comité de selección">
      <Formulario accion={redactarActaSeleccion} className="gap-4 px-4 pb-4">
        {(r) => {
          const e = (n: string) => (r.ok ? undefined : r.campos?.[n]);
          return (
            <>
              <input type="hidden" name="candidatura_id" value={candidaturaId} />
              {pendientes > 0 ? (
                <div className="flex flex-col gap-3 rounded-md border border-filete p-3">
                  <p className="flex flex-wrap items-center gap-2 text-sm text-titular">
                    <Estado valor="atencion" rotulo={textoFaltan(pendientes, diagnostico)} />
                    Se puede celebrar igual: queda en el acta con lo que faltaba y por qué.
                  </p>
                  <Campo etiqueta="Por qué se celebra igual" obligatorio error={e("advertencia_motivo")}>
                    <AreaTexto name="advertencia_motivo" rows={2} required />
                  </Campo>
                </div>
              ) : null}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Campo etiqueta="Fecha del comité" obligatorio error={e("fecha")}>
                  <Texto type="date" name="fecha" required defaultValue={new Date().toISOString().slice(0, 10)} />
                </Campo>
                <Campo etiqueta="Decisión" obligatorio error={e("decision")}>
                  <Seleccion
                    name="decision"
                    value={decision}
                    onChange={(ev) => setDecision(ev.currentTarget.value as DecisionSeleccion | "")}
                    required
                  >
                    <option value="">Elige…</option>
                    {Object.entries(DECISIONES_SELECCION).map(([v, n]) => (
                      <option key={v} value={v}>
                        {n}
                      </option>
                    ))}
                  </Seleccion>
                </Campo>
              </div>

              <Miembros personas={personas} marcados={marcados} />
              {e("miembros") ? <p className="text-xs text-mal">{e("miembros")}</p> : null}

              <Campo etiqueta="Resumen" obligatorio error={e("resumen")} ayuda="Qué se valoró del due diligence. Es lo que firma cada miembro">
                <AreaTexto name="resumen" rows={4} required />
              </Campo>

              {decision === "no_entra" ? (
                <>
                  <Campo etiqueta="Motivo" obligatorio error={e("motivo")}>
                    <AreaTexto name="motivo" rows={2} required />
                  </Campo>
                  <CampoMensajeDescarte
                    inicial={mensajeDescartePreseleccionada(contacto, startup)}
                    startup={startup}
                    ayuda="Le llega por correo cuando el acta la firman todos"
                    error={e("mensaje")}
                  />
                </>
              ) : null}

              <div>
                <Boton variante="secundario">Guardar el acta para firmar</Boton>
              </div>
            </>
          );
        }}
      </Formulario>
    </Desplegable>
  );
}

export function FirmarActa({ actaId, candidaturaId }: { actaId: string; candidaturaId: string }) {
  return (
    <Formulario accion={firmarActa}>
      {() => (
        <>
          <input type="hidden" name="acta_id" value={actaId} />
          <input type="hidden" name="candidatura_id" value={candidaturaId} />
          <button type="submit" className="accion text-xs font-medium text-titular">
            Firmar el acta
          </button>
        </>
      )}
    </Formulario>
  );
}

/**
 * Rehacer el PDF de un acta cerrada con el diseño de ahora: solo dirección.
 * Se queda montado con su mensaje: el acuse dice que el de antes sigue.
 */
export function RegenerarPdfActa({ actaId, candidaturaId }: { actaId: string; candidaturaId: string }) {
  return (
    <Formulario accion={regenerarPdfActa}>
      {() => (
        <>
          <input type="hidden" name="acta_id" value={actaId} />
          <input type="hidden" name="candidatura_id" value={candidaturaId} />
          <button type="submit" className="accion text-xs">
            Regenerar el PDF
          </button>
        </>
      )}
    </Formulario>
  );
}

export function BorrarActa({ actaId, candidaturaId }: { actaId: string; candidaturaId: string }) {
  return (
    <Formulario accion={borrarActa}>
      {() => (
        <>
          <input type="hidden" name="acta_id" value={actaId} />
          <input type="hidden" name="candidatura_id" value={candidaturaId} />
          <button type="submit" className="accion accion-riesgo text-xs">
            Descartar este borrador
          </button>
        </>
      )}
    </Formulario>
  );
}

/** El comité por defecto, en Programa */
export function ComiteDefecto({ personas, marcados }: { personas: Persona[]; marcados: string[] }) {
  return (
    <Formulario accion={guardarComiteDefecto} className="px-4 py-4">
      {() => (
        <>
          <Miembros personas={personas} marcados={marcados} />
          <div>
            <Boton>Guardar el comité</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

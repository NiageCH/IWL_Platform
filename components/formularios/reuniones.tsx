"use client";

import { useState } from "react";
import { aceptarFranja, anotarReunion, cambiarEnlaceReunion, cancelarReunion, proponerReunion } from "@/lib/acciones/reuniones";
import {
  AreaTexto,
  Boton,
  Campo,
  Desplegable,
  Formulario,
  Seleccion,
  Texto,
} from "@/components/ui/formulario";
import { BarraSubida, useSubidas, type CampoSubida } from "@/components/ui/subida";
import { textoLimite } from "@/lib/subidas";

/** Los adjuntos de una reunión van al expediente de la candidatura */
const ADJUNTOS_REUNION: CampoSubida[] = [
  {
    campo: "adjuntos",
    clase: "reunion",
    destino: (fd) => ({ clase: "reunion", candidaturaId: String(fd.get("candidatura_id")) }),
  },
];

/** Las dos o tres franjas, en hora de Madrid, y su duración */
export function CamposFranjas({
  campos,
  duracionFija,
}: {
  campos?: Record<string, string>;
  /** Si la duración ya está decidida —la de IWL, cuando propone ella—, no se pregunta */
  duracionFija?: number;
}) {
  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <Campo key={n} etiqueta={`Fecha ${n}`} obligatorio={n < 3} error={campos?.[`franja_${n}`]}>
            <Texto type="datetime-local" name={`franja_${n}`} required={n < 3} />
          </Campo>
        ))}
      </div>
      {duracionFija ? (
        <input type="hidden" name="duracion" value={duracionFija} />
      ) : (
        <Campo etiqueta="Duración">
          <Seleccion name="duracion" defaultValue={45}>
            <option value={30}>30 minutos</option>
            <option value={45}>45 minutos</option>
            <option value={60}>Una hora</option>
          </Seleccion>
        </Campo>
      )}
    </>
  );
}

/**
 * Proponer una reunión: dos o tres franjas, quién va de IWL, el formato y,
 * si se quiere, una nota. Ella las ve en su página y elige, o propone
 * otras. Con una reunión en juego, esto la sustituye: si estaba
 * confirmada, es un cambio, y se pide el motivo. Sin mensaje: el acuse es
 * la reunión en la lista, y el correo, en el bloque «Correos».
 */
export function ProponerReunion({
  candidaturaId,
  personas,
  titulo = "Proponer reunión",
  cambio = false,
}: {
  candidaturaId: string;
  personas: { id: string; nombre: string }[];
  titulo?: string;
  /** Cambiar una confirmada: pide el motivo, que va en el correo */
  cambio?: boolean;
}) {
  const [formato, setFormato] = useState<"videollamada" | "presencial">("videollamada");
  return (
    <Desplegable titulo={titulo}>
      <Formulario accion={proponerReunion} className="gap-4 px-4 pb-4">
        {(r) => {
          const campos = r.ok ? undefined : r.campos;
          return (
            <>
              <input type="hidden" name="candidatura_id" value={candidaturaId} />
              <p className="text-sm text-secundario">
                Dos o tres fechas, en hora de Madrid. Ella las ve en su página, elige
                una o propone otras, y le llega un correo.
              </p>
              <CamposFranjas campos={campos} />
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 text-sm text-titular">Quién va de IWL</legend>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-cuerpo">
                  {personas.map((p) => (
                    <label key={p.id} className="flex items-center gap-2">
                      <input type="checkbox" name="iwl" value={p.id} />
                      {p.nombre}
                    </label>
                  ))}
                </div>
                {campos?.iwl ? <span className="text-xs text-mal">{campos.iwl}</span> : null}
              </fieldset>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Campo etiqueta="Formato" obligatorio error={campos?.formato}>
                  <Seleccion
                    name="formato"
                    value={formato}
                    onChange={(e) => setFormato(e.currentTarget.value as "videollamada" | "presencial")}
                  >
                    <option value="videollamada">Videollamada</option>
                    <option value="presencial">En persona</option>
                  </Seleccion>
                </Campo>
                {formato === "videollamada" ? (
                  <p className="self-end text-xs text-secundario">
                    El enlace se pone solo al confirmarse la fecha: tu sala de Mi cuenta o, si no tienes, una de Jitsi.
                    Después lo puedes cambiar.
                  </p>
                ) : (
                  <Campo etiqueta="Dirección" obligatorio error={campos?.direccion}>
                    <Texto name="direccion" required />
                  </Campo>
                )}
              </div>
              <Campo etiqueta="Nota para ella" ayuda="Opcional: para qué es, qué conviene traer">
                <AreaTexto name="nota" rows={2} />
              </Campo>
              {cambio ? (
                <Campo
                  etiqueta="Por qué se cambia"
                  ayuda="Va en el correo que le llega"
                  obligatorio
                  error={!r.ok ? r.campos?.motivo : undefined}
                >
                  <AreaTexto name="motivo" rows={2} required />
                </Campo>
              ) : null}
              <div>
                <Boton variante="secundario">{cambio ? "Cambiar la reunión" : "Proponer las fechas"}</Boton>
              </div>
            </>
          );
        }}
      </Formulario>
    </Desplegable>
  );
}

/** Aceptar una de las fechas que propuso ella. El acuse es la reunión confirmada */
export function AceptarFranja({
  reunionId,
  candidaturaId,
  inicio,
}: {
  reunionId: string;
  candidaturaId: string;
  inicio: string;
}) {
  return (
    <Formulario accion={aceptarFranja}>
      {() => (
        <>
          <input type="hidden" name="reunion_id" value={reunionId} />
          <input type="hidden" name="candidatura_id" value={candidaturaId} />
          <input type="hidden" name="inicio" value={inicio} />
          <button type="submit" className="accion text-xs font-medium text-titular">
            Aceptar esta
          </button>
        </>
      )}
    </Formulario>
  );
}

/** El enlace de una videollamada confirmada: entrar, o copiarlo para mandarlo por otro lado */
export function EnlaceReunion({ enlace }: { enlace: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <span className="flex flex-wrap items-center gap-2">
      <a href={enlace} className="accion text-sm font-medium text-titular" target="_blank" rel="noreferrer">
        Unirse
      </a>
      <button
        type="button"
        className="accion text-sm text-titular"
        onClick={async () => {
          await navigator.clipboard.writeText(enlace);
          setCopiado(true);
          setTimeout(() => setCopiado(false), 2000);
        }}
      >
        <span aria-live="polite">{copiado ? "Copiado" : "Copiar"}</span>
      </button>
    </span>
  );
}

/** Otro enlace para la misma reunión. El acuse es su mensaje: dice si el correo salió */
export function CambiarEnlace({ reunionId, candidaturaId }: { reunionId: string; candidaturaId: string }) {
  return (
    <Desplegable titulo="Cambiar el enlace">
      <Formulario accion={cambiarEnlaceReunion} className="gap-3 px-4 pb-4">
        {(r) => (
          <>
            <input type="hidden" name="reunion_id" value={reunionId} />
            <input type="hidden" name="candidatura_id" value={candidaturaId} />
            <Campo
              etiqueta="Enlace nuevo"
              ayuda="La fecha no cambia. Le llega un correo con el enlace y la invitación"
              obligatorio
              error={r.ok ? undefined : r.campos?.enlace}
            >
              <Texto name="enlace" inputMode="url" autoComplete="off" placeholder="meet.google.com/…" required />
            </Campo>
            <div>
              <Boton variante="secundario">Cambiar el enlace</Boton>
            </div>
          </>
        )}
      </Formulario>
    </Desplegable>
  );
}

/** Cancelar, con motivo. El acuse es la reunión cancelada en la lista */
export function CancelarReunion({ reunionId, candidaturaId }: { reunionId: string; candidaturaId: string }) {
  return (
    <Desplegable titulo="Cancelar la reunión">
      <Formulario accion={cancelarReunion} className="gap-3 px-4 pb-4">
        {(r) => (
          <>
            <input type="hidden" name="reunion_id" value={reunionId} />
            <input type="hidden" name="candidatura_id" value={candidaturaId} />
            <Campo etiqueta="Motivo" obligatorio ayuda="Va en el correo que le llega" error={r.ok ? undefined : r.campos?.motivo}>
              <AreaTexto name="motivo" rows={2} required />
            </Campo>
            <div>
              <Boton variante="secundario">Cancelar la reunión</Boton>
            </div>
          </>
        )}
      </Formulario>
    </Desplegable>
  );
}

/**
 * Anotar una reunión: la que se propuso, o una que se celebró sin pasar
 * por aquí. Fecha, quién estuvo, qué se habló, cómo quedó y lo que se
 * compartió.
 */
export function AnotarReunion({
  candidaturaId,
  reunionId,
  contacto,
}: {
  candidaturaId: string;
  reunionId?: string;
  contacto: string;
}) {
  const { progreso, conSubidas } = useSubidas();
  return (
    <Desplegable titulo={reunionId ? "Anotar esta reunión" : "Anotar una reunión"}>
      <Formulario accion={conSubidas(anotarReunion, ADJUNTOS_REUNION)} className="gap-4 px-4 pb-4">
        {(r) => (
          <>
            <input type="hidden" name="candidatura_id" value={candidaturaId} />
            <input type="hidden" name="reunion_id" value={reunionId ?? ""} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Campo etiqueta="Fue el" obligatorio error={r.ok ? undefined : r.campos?.celebrada_on}>
                <Texto type="date" name="celebrada_on" required />
              </Campo>
              <Campo etiqueta="Cómo quedó" obligatorio error={r.ok ? undefined : r.campos?.conclusion}>
                <Seleccion name="conclusion" defaultValue="" required>
                  <option value="">Elige…</option>
                  <option value="seguir">Seguir</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="no_seguir">No seguir</option>
                </Seleccion>
              </Campo>
              <Campo etiqueta="De IWL" ayuda="Una persona por línea" error={r.ok ? undefined : r.campos?.de_iwl}>
                <AreaTexto name="de_iwl" rows={2} />
              </Campo>
              <Campo etiqueta="De la candidatura" ayuda="Una persona por línea">
                <AreaTexto name="de_candidatura" rows={2} defaultValue={contacto} />
              </Campo>
            </div>
            <Campo etiqueta="Qué se habló" obligatorio error={r.ok ? undefined : r.campos?.notas}>
              {/* Mínimo aquí también: los adjuntos se suben antes de que la acción lo mire */}
              <AreaTexto name="notas" rows={4} required minLength={10} />
            </Campo>
            <Campo
              etiqueta="Adjuntos"
              ayuda={`Lo que se compartió: presentación, notas, lo que sea. ${textoLimite("reunion")} por fichero.`}
              error={r.ok ? undefined : r.campos?.adjuntos}
            >
              <Texto type="file" name="adjuntos" multiple />
            </Campo>
            <BarraSubida progreso={progreso} />
            <div>
              <Boton variante="secundario">Guardar la reunión</Boton>
            </div>
          </>
        )}
      </Formulario>
    </Desplegable>
  );
}

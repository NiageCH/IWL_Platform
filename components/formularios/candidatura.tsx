"use client";

import { ESTADIOS, ORDEN_ESTADIOS } from "@/lib/estadios";
import { CampoMensajeDescarte } from "@/components/formularios/mensaje-descarte";
import { mensajeDescarte } from "@/lib/comite";

import { useState } from "react";
import { cifraEquity } from "@/lib/utils";
import { Pencil } from "lucide-react";
import {
  anadirEnlace,
  anotarEvento,
  corregirPaso,
  descartarCandidatura,
  editarCandidatura,
  guardarAcuerdo,
  guardarSituacionCandidatura,
  sacarEnlaceAcceso,
  volverAEnviarAcceso,
  quitarEnlace,
  reabrirCandidatura,
} from "@/lib/acciones/candidaturas";
import {
  AreaTexto,
  Boton,
  Campo,
  Desplegable,
  Formulario,
  Seleccion,
  Texto,
} from "@/components/ui/formulario";
import {
  PASOS_CORREGIBLES,
  type EstadoCandidatura,
} from "@/lib/embudo";
import type { DatosSocietarios } from "@/lib/societario";
import { CamposSituacion } from "@/components/formularios/situacion";

const ESTADOS_ENTRADA = ORDEN_ESTADIOS.map((e) => ({ codigo: e, nombre: ESTADIOS[e] }));

/**
 * Corregir el paso: solo dirección, con motivo, y para arreglar un error.
 * Avanzar, avanza sola (REVISION, 25 dic).
 */
export function CorregirPaso({ id, estado }: { id: string; estado: EstadoCandidatura }) {
  return (
    <Desplegable titulo="Corregir el paso">
      <Formulario accion={corregirPaso}>
        {(r) => (
          <>
            <input type="hidden" name="id" value={id} />
            <p className="text-xs text-secundario">
              Para arreglar un error, no para avanzar: el paso cambia solo. A Preseleccionada,
              Propuesta de Acuerdo y Seleccionada solo llevan las actas y las firmas.
            </p>
            <Campo etiqueta="El paso en que está de verdad" obligatorio error={r.ok ? undefined : r.campos?.estado}>
              <Seleccion name="estado" defaultValue="" required>
                <option value="">Elige…</option>
                {PASOS_CORREGIBLES.filter((p) => p.codigo !== estado).map((p) => (
                  <option key={p.codigo} value={p.codigo}>
                    {p.nombre}
                  </option>
                ))}
              </Seleccion>
            </Campo>
            <Campo etiqueta="Por qué" obligatorio ayuda="Queda en «Qué ha pasado»" error={r.ok ? undefined : r.campos?.motivo}>
              <AreaTexto name="motivo" rows={2} required />
            </Campo>
            <Boton variante="secundario">Corregir</Boton>
          </>
        )}
      </Formulario>
    </Desplegable>
  );
}

export function DescartarCandidatura({ id, contacto, startup }: { id: string; contacto: string; startup: string }) {
  return (
    <Desplegable titulo="Descartar esta candidatura">
      <Formulario accion={descartarCandidatura}>
        {(r) => (
          <>
            <input type="hidden" name="id" value={id} />
            <Campo
              etiqueta="Por qué"
              obligatorio
              ayuda="Para IWL. Se guarda también desde qué paso se cae, que es la mitad del valor de descartar."
              error={r.ok ? undefined : r.campos?.motivo}
            >
              <AreaTexto name="motivo" rows={3} required />
            </Campo>
            <CampoMensajeDescarte
              inicial={mensajeDescarte(contacto, startup, true)}
              startup={startup}
              ayuda="Le llega por correo al descartarla"
              error={r.ok ? undefined : r.campos?.mensaje}
            />
            <Boton variante="secundario">Descartar y enviar el mensaje</Boton>
          </>
        )}
      </Formulario>
    </Desplegable>
  );
}

export function ReabrirCandidatura({ id }: { id: string }) {
  return (
    <Formulario accion={reabrirCandidatura}>
      {() => (
        <>
          <input type="hidden" name="id" value={id} />
          <Boton variante="secundario">
            Reabrir, en el paso donde se quedó
          </Boton>
        </>
      )}
    </Formulario>
  );
}

/** Lo del acuerdo: cuándo se propone, estado verificado y equity */
export function AcuerdoCandidatura({
  id,
  propuesto,
  verificado,
  equity,
  aportacion,
}: {
  id: string;
  propuesto: string | null;
  verificado: string | null;
  equity: number | null;
  aportacion: string | null;
}) {
  return (
    <Formulario accion={guardarAcuerdo}>
      {(r) => (
        <>
          <input type="hidden" name="id" value={id} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Acuerdo propuesto el">
              <Texto
                key={propuesto ?? "sin-propuesta"}
                type="date"
                name="acuerdo_propuesto_on"
                defaultValue={propuesto ?? ""}
              />
            </Campo>
            <Campo
              etiqueta="Etapa, tras la revisión de entrada"
              ayuda="En qué punto está de verdad, no el que declaró al presentarse. Es la que hereda la compañía al firmar."
            >
              {/*
                La `key` con el valor fuerza a React a volver a montar el
                desplegable cuando el servidor devuelve otro. Sin ella, un
                campo no controlado conserva el valor con el que se montó:
                se guardaba bien y la pantalla seguía enseñando el anterior,
                que es justo lo que se vio al probar —«si recargas la página
                sí quedó guardado»—.
              */}
              <Seleccion
                key={verificado ?? "sin-fijar"}
                name="estado_verificado"
                defaultValue={verificado ?? ""}
              >
                <option value="">Sin fijar</option>
                {ESTADOS_ENTRADA.map((e) => (
                  <option key={e.codigo} value={e.codigo}>
                    {e.nombre}
                  </option>
                ))}
              </Seleccion>
            </Campo>
            <Campo
              etiqueta="Equity que se pide (%)"
              error={r.ok ? undefined : r.campos?.equity_pct}
            >
              <Texto
                key={equity === null ? "sin-equity" : String(equity)}
                name="equity_pct"
                inputMode="decimal"
                defaultValue={cifraEquity(equity)}
              />
            </Campo>
          </div>
          <Campo etiqueta="Qué aporta IWL">
            <AreaTexto
              name="aportacion_propuesta"
              rows={3}
              defaultValue={aportacion ?? ""}
            />
          </Campo>
          <Boton>Guardar</Boton>
        </>
      )}
    </Formulario>
  );
}

export function EnlacesCandidatura({
  candidaturaId,
  enlaces,
}: {
  candidaturaId: string;
  enlaces: { id: string; titulo: string; url: string; tipo: string | null }[];
}) {
  return (
    <div className="flex flex-col gap-3">
      {enlaces.length > 0 ? (
        <ul className="divide-y divide-filete">
          {enlaces.map((e) => (
            <li key={e.id} className="flex items-center gap-3 py-2">
              <span className="min-w-0 flex-1">
                <a
                  href={e.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="enlace block truncate text-sm text-titular"
                >
                  {e.titulo}
                </a>
                <span className="block truncate text-xs text-metadato">
                  {e.tipo ? `${e.tipo} · ` : ""}
                  {e.url}
                </span>
              </span>
              <Formulario accion={quitarEnlace}>
                {() => (
                  <>
                    <input type="hidden" name="id" value={e.id} />
                    <input
                      type="hidden"
                      name="candidatura_id"
                      value={candidaturaId}
                    />
                    <button
                      type="submit"
                      className="accion accion-riesgo text-xs text-metadato"
                    >
                      quitar
                    </button>
                  </>
                )}
              </Formulario>
            </li>
          ))}
        </ul>
      ) : null}

      <Desplegable titulo="Añadir un enlace">
        <Formulario accion={anadirEnlace}>
          {(r) => (
            <>
              <input
                type="hidden"
                name="candidatura_id"
                value={candidaturaId}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Campo
                  etiqueta="Qué es"
                  error={r.ok ? undefined : r.campos?.titulo}
                >
                  <Texto name="titulo" placeholder="Pitch deck" required />
                </Campo>
                <Campo etiqueta="Tipo">
                  <Texto name="tipo" placeholder="Presentación, plan…" />
                </Campo>
              </div>
              <Campo
                etiqueta="Dirección"
                ayuda="El enlace de Drive, o de donde esté."
                error={r.ok ? undefined : r.campos?.url}
              >
                <Texto name="url" placeholder="https://" required />
              </Campo>
              <Boton>Añadir</Boton>
            </>
          )}
        </Formulario>
      </Desplegable>
    </div>
  );
}

export function AnotarEvento({ candidaturaId }: { candidaturaId: string }) {
  const [tipo, setTipo] = useState("reunion");

  return (
    <Desplegable titulo="Anotar una reunión, un comité o una nota">
      <Formulario accion={anotarEvento}>
        {(r) => (
          <>
            <input type="hidden" name="candidatura_id" value={candidaturaId} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Qué ha sido">
                <Seleccion
                  name="tipo"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                >
                  <option value="reunion">Reunión</option>
                  <option value="comite">Comité</option>
                  <option value="nota">Nota</option>
                </Seleccion>
              </Campo>
              <Campo etiqueta="Cuándo">
                <Texto type="date" name="ocurrido_on" />
              </Campo>
            </div>
            <Campo etiqueta="Título">
              <Texto
                name="titulo"
                placeholder={
                  tipo === "comite" ? "Decisión del comité" : "De qué se habló"
                }
              />
            </Campo>
            <Campo
              etiqueta={tipo === "comite" ? "El informe" : "Qué pasó"}
              ayuda={
                tipo === "comite"
                  ? "Lo que se decidió y por qué. Es lo que se mira al revisar la convocatoria."
                  : undefined
              }
              error={r.ok ? undefined : r.campos?.detalle}
            >
              <AreaTexto name="detalle" rows={tipo === "comite" ? 6 : 3} required />
            </Campo>
            <Boton>Anotar</Boton>
          </>
        )}
      </Formulario>
    </Desplegable>
  );
}

/**
 * Volver a enviarle el acceso, o crearle la cuenta si no la tiene. Uno solo
 * para los dos casos, y siempre en el mismo sitio del árbol: crearla vuelve
 * falso «sin cuenta», y con dos ramas se llevaría su propio acuse.
 *
 * La contraseña temporal no se enseña (REVISION, 25 dic).
 */
export function EnviarAcceso({ id, tieneCuenta }: { id: string; tieneCuenta: boolean }) {
  return (
    <Formulario accion={volverAEnviarAcceso} className="gap-3">
      {() => (
        <>
          <input type="hidden" name="id" value={id} />
          <div>
            <Boton variante="secundario">
              {tieneCuenta ? "Volver a enviar el acceso" : "Crear su cuenta y enviar el acceso"}
            </Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/**
 * El enlace de un acceso retenido. En dos pasos, sacarlo y copiarlo, porque
 * Safari no deja copiar al portapapeles después de esperar al servidor. No
 * se cierra solo: no se vuelve a enseñar.
 */
export function EnlaceAcceso({ id }: { id: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  return (
    <Formulario
      accion={async (datos) => {
        const r = await sacarEnlaceAcceso(datos);
        if (r.ok && r.url) {
          setUrl(r.url);
          setCopiado(false);
        }
        return r;
      }}
      className="gap-2"
    >
      {() => (
        <>
          <input type="hidden" name="id" value={id} />
          <div>
            <button type="submit" className="accion text-xs">
              {url ? "Sacar otro enlace" : "Sacar el enlace para copiarlo"}
            </button>
          </div>
          {url ? (
            <>
              <div className="flex items-center gap-2">
                <code
                  aria-label="Su enlace de acceso"
                  className="min-w-0 flex-1 truncate rounded-md border border-filete bg-hundido px-3 py-2 text-xs text-secundario"
                >
                  {url}
                </code>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(url);
                    setCopiado(true);
                  }}
                  className="boton-marca shrink-0 px-4 py-2 text-xs"
                >
                  {copiado ? "Copiado" : "Copiar"}
                </button>
              </div>
              <p className="text-xs text-metadato">
                Dáselo solo a ella: quien lo abra elige la contraseña de su cuenta. Vale una vez y caduca en una
                hora. Si sacas otro, este deja de valer.
              </p>
            </>
          ) : null}
        </>
      )}
    </Formulario>
  );
}

/**
 * El acceso de la candidata: el enlace privado y, preseleccionada, su cuenta.
 *
 * El enlace se enseña para copiarlo y mandarlo a mano, porque todavía no hay
 * envío de correo. El día que lo haya, esto sigue valiendo igual.
 */
export function AccesoCandidata({
  id,
  token,
  tieneCuenta,
  correo,
  base,
  estado,
  yaEntro = false,
}: {
  id: string;
  token: string | null;
  tieneCuenta: boolean;
  correo: string;
  /** La dirección de la plataforma, para componer el enlace entero */
  base: string;
  /** En qué paso está: hasta la preselección no hay cuenta */
  estado: string;
  /**
   * Ya eligió su contraseña: repetirle el acceso no tiene sentido. Si la
   * olvida, la cambia ella en la entrada.
   */
  yaEntro?: boolean;
}) {
  const [copiado, setCopiado] = useState(false);
  const antesDelComite = ["presentada", "en_revision", "reunion", "comite"].includes(estado);
  const enlace = token ? `${base}/candidatura/${token}` : null;

  return (
    <div className="flex flex-col gap-4 px-5 py-4">
      {tieneCuenta ? (
        <div>
          <p className="text-sm text-cuerpo">
            Entra con <strong>{correo}</strong> y carga su documentación desde
            la plataforma.
          </p>
          <p className="mt-1 text-xs text-metadato">
            El enlace privado quedó anulado al darle la cuenta: a partir del
            NDA el acceso tiene que poder retirarse, y una dirección
            reenviada no se retira.
          </p>
        </div>
      ) : enlace ? (
        <>
          <div>
            <p className="text-sm text-cuerpo">
              Su enlace privado. Mándaselo tú de momento: todavía no hay
              envío de correo.
            </p>
            <p className="mt-1 text-xs text-metadato">
              Ahí ve en qué punto está y puede añadir lo que se le olvidó.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-md border border-filete bg-hundido px-3 py-2 text-xs text-secundario">
              {enlace}
            </code>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(enlace);
                setCopiado(true);
                setTimeout(() => setCopiado(false), 2000);
              }}
              className="boton-marca shrink-0 px-4 py-2 text-xs"
            >
              {copiado ? "Copiado" : "Copiar"}
            </button>
          </div>
        </>
      ) : (
        <p className="text-sm text-secundario">
          Esta candidatura no tiene enlace activo ni cuenta.
        </p>
      )}

      {antesDelComite ? (
        <p className="text-sm text-secundario">
          La cuenta se crea sola cuando se cierra el acta que la preselecciona, y le llega un
          correo con un enlace para elegir su contraseña.
        </p>
      ) : estado !== "descartada" && !yaEntro ? (
        <EnviarAcceso id={id} tieneCuenta={tieneCuenta} />
      ) : null}
    </div>
  );
}

/**
 * Corregir los datos de una candidatura.
 *
 * `editarCandidatura` existía desde el principio y **no tenía botón**: en el
 * embudo, una startup con el nombre mal escrito o el correo equivocado se
 * quedaba así hasta firmar. Es la misma familia de fallo que `borrarEtapa` y
 * `moverHito`: la acción está, con sus tipos y su validación, y no se puede
 * llamar desde ninguna pantalla.
 *
 * No incluye la cohorte ni el estado: la cohorte se decide al darla de alta
 * y el paso se mueve con sus botones, que además dejan rastro en el
 * historial. Esto es para corregir datos, no para saltarse el proceso.
 */
export function EditarCandidatura({
  candidatura,
}: {
  candidatura: {
    id: string;
    nombre: string;
    sector: string | null;
    one_liner: string | null;
    website: string | null;
    pais: string | null;
    contacto_nombre: string | null;
    contacto_apellidos: string | null;
    contacto_email: string | null;
    contacto_telefono: string | null;
    contacto_cargo: string | null;
    estado_declarado: string | null;
    equipo_personas: number | null;
    liderazgo_femenino_pct: number | string | null;
    origen: string | null;
    notas: string | null;
  };
}) {
  const [abierto, setAbierto] = useState(false);

  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="accion text-xs"
      >
        <Pencil aria-hidden="true" className="size-3.5 text-acento-texto" />
        Corregir los datos
      </button>
    );
  }

  return (
    <div className="w-full border-t border-filete pt-4">
      <Formulario accion={editarCandidatura}>
        {(r) => (
          <>
            <input type="hidden" name="id" value={candidatura.id} />

            <div className="grid gap-4 sm:grid-cols-2">
              <Campo
                etiqueta="Startup"
                obligatorio
                error={r.ok ? undefined : r.campos?.nombre}
              >
                <Texto name="nombre" required defaultValue={candidatura.nombre} />
              </Campo>
              <Campo etiqueta="Sector" error={r.ok ? undefined : r.campos?.sector}>
                <Texto name="sector" defaultValue={candidatura.sector ?? ""} />
              </Campo>
              <Campo etiqueta="Web" error={r.ok ? undefined : r.campos?.website}>
                <Texto
                  name="website"
                  placeholder="https://"
                  defaultValue={candidatura.website ?? ""}
                />
              </Campo>
              <Campo etiqueta="País" error={r.ok ? undefined : r.campos?.pais}>
                <Texto name="pais" defaultValue={candidatura.pais ?? ""} />
              </Campo>
            </div>

            <Campo
              etiqueta="En una frase"
              error={r.ok ? undefined : r.campos?.one_liner}
            >
              <AreaTexto
                name="one_liner"
                rows={2}
                defaultValue={candidatura.one_liner ?? ""}
              />
            </Campo>

            <div className="grid gap-4 sm:grid-cols-2">
              <Campo
                etiqueta="Persona de contacto: nombre"
                obligatorio
                error={r.ok ? undefined : r.campos?.contacto_nombre}
              >
                <Texto
                  name="contacto_nombre"
                  required
                  defaultValue={candidatura.contacto_nombre ?? ""}
                />
              </Campo>
              <Campo
                etiqueta="Sus apellidos"
                error={r.ok ? undefined : r.campos?.contacto_apellidos}
              >
                <Texto
                  name="contacto_apellidos"
                  defaultValue={candidatura.contacto_apellidos ?? ""}
                />
              </Campo>
              <Campo
                etiqueta="Su cargo"
                error={r.ok ? undefined : r.campos?.contacto_cargo}
              >
                <Texto
                  name="contacto_cargo"
                  defaultValue={candidatura.contacto_cargo ?? ""}
                />
              </Campo>
              <Campo
                etiqueta="Su correo"
                obligatorio
                error={r.ok ? undefined : r.campos?.contacto_email}
              >
                <Texto
                  name="contacto_email"
                  type="email"
                  required
                  defaultValue={candidatura.contacto_email ?? ""}
                />
              </Campo>
              <Campo
                etiqueta="Su teléfono"
                error={r.ok ? undefined : r.campos?.contacto_telefono}
              >
                <Texto
                  name="contacto_telefono"
                  defaultValue={candidatura.contacto_telefono ?? ""}
                />
              </Campo>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Campo
                etiqueta="Dice estar en"
                error={r.ok ? undefined : r.campos?.estado_declarado}
              >
                <Seleccion
                  key={candidatura.estado_declarado ?? "sin-fijar"}
                  name="estado_declarado"
                  defaultValue={candidatura.estado_declarado ?? ""}
                >
                  <option value="">Sin decir</option>
                  {ESTADOS_ENTRADA.map((e) => (
                    <option key={e.codigo} value={e.codigo}>
                      {e.nombre}
                    </option>
                  ))}
                </Seleccion>
              </Campo>
              <Campo
                etiqueta="Cuántas personas"
                error={r.ok ? undefined : r.campos?.equipo_personas}
              >
                <Texto
                  name="equipo_personas"
                  inputMode="numeric"
                  defaultValue={candidatura.equipo_personas ?? ""}
                />
              </Campo>
              <Campo
                etiqueta="Liderazgo femenino (%)"
                error={r.ok ? undefined : r.campos?.liderazgo_femenino_pct}
              >
                <Texto
                  name="liderazgo_femenino_pct"
                  inputMode="decimal"
                  defaultValue={candidatura.liderazgo_femenino_pct ?? ""}
                />
              </Campo>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Cómo llegó" error={r.ok ? undefined : r.campos?.origen}>
                <Texto name="origen" defaultValue={candidatura.origen ?? ""} />
              </Campo>
              <Campo etiqueta="Notas" error={r.ok ? undefined : r.campos?.notas}>
                <Texto name="notas" defaultValue={candidatura.notas ?? ""} />
              </Campo>
            </div>

            <div className="flex gap-2">
              <Boton>Guardar</Boton>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="rounded-full border border-filete bg-elevado px-4 py-2 text-sm text-secundario"
              >
                Cerrar
              </button>
            </div>
          </>
        )}
      </Formulario>
    </div>
  );
}

/** La situación societaria de la candidatura, antes de firmar */
export function SituacionCandidatura({
  id,
  inicial,
}: {
  id: string;
  inicial?: Partial<DatosSocietarios>;
}) {
  return (
    <Formulario accion={guardarSituacionCandidatura} className="px-4 py-4">
      {(r) => (
        <>
          <input type="hidden" name="id" value={id} />
          <CamposSituacion inicial={inicial} errores={r.ok ? undefined : r.campos} />
          <div>
            <Boton variante="secundario">Guardar la situación</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

"use client";

import { ESTADIOS, ORDEN_ESTADIOS } from "@/lib/estadios";
import { CamposSituacion } from "@/components/formularios/situacion";
import { useState, useTransition } from "react";
import { FileText } from "lucide-react";
import { BarraSubida, useSubidas, type CampoSubida } from "@/components/ui/subida";
import { textoLimite } from "@/lib/subidas";
import {
  abrirCv,
  subirCv,
  crearCohorte,
  crearCompania,
  guardarObjetivosTraccion,
  guardarPesosMadurez,
  guardarBandas,
  guardarObjetivo,
  guardarPesoArea,
  guardarPesoDimension,
  guardarTarifa,
  guardarUmbrales,
  quitarAsignacion,
} from "@/lib/acciones/admin";
import {
  AreaTexto,
  Boton,
  Campo,
  Desplegable,
  Formulario,
  Seleccion,
  Texto,
} from "@/components/ui/formulario";

const ETAPAS = [
  { valor: "pre_semilla", texto: "Pre-semilla" },
  { valor: "semilla", texto: "Semilla" },
  { valor: "serie_a", texto: "Serie A" },
];

const ESTADOS_ENTRADA = ORDEN_ESTADIOS.map((e) => ({ valor: e, texto: ESTADIOS[e] }));

const PERFILES = [
  { valor: "software", texto: "Software" },
  { valor: "software_ia", texto: "Software con IA" },
  { valor: "hardware", texto: "Hardware" },
];

/**
 * Alta de compañía.
 *
 * Crear la fila es lo de menos: la función de la base instancia además el
 * checklist, las secciones del business plan y los KPI del núcleo. Sin eso, la
 * compañía nace sin nada en lo que trabajar.
 */
export function FormularioCompania({
  cohortes,
  plantillas,
}: {
  cohortes: Array<{ id: string; name: string }>;
  plantillas: Array<{
    id: string;
    nombre: string;
    estadoEntrada: string;
    etapas: number;
    hitos: number;
  }>;
}) {
  return (
    <Desplegable titulo="Dar de alta una compañía">
      <Formulario accion={crearCompania}>
        {(resultado) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo
                etiqueta="Nombre"
                error={!resultado.ok ? resultado.campos?.name : undefined}
              >
                <Texto
                  name="name"
                  required
                  placeholder="Marea Clínica"
                  error={!resultado.ok && Boolean(resultado.campos?.name)}
                />
              </Campo>

              <Campo
                etiqueta="Identificador"
                ayuda="Va en la dirección web. En minúsculas y con guiones"
                error={!resultado.ok ? resultado.campos?.slug : undefined}
              >
                <Texto
                  name="slug"
                  required
                  placeholder="marea-clinica"
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  error={!resultado.ok && Boolean(resultado.campos?.slug)}
                />
              </Campo>

              <Campo etiqueta="Sector">
                <Texto name="sector" placeholder="Salud digital" />
              </Campo>

              <Campo
                etiqueta="Etapa"
                ayuda="Decide el nivel objetivo de cada dimensión técnica"
              >
                <Seleccion name="stage" required defaultValue="pre_semilla">
                  {ETAPAS.map((e) => (
                    <option key={e.valor} value={e.valor}>
                      {e.texto}
                    </option>
                  ))}
                </Seleccion>
              </Campo>

              <Campo
                etiqueta="Estado de entrada"
                ayuda="Qué tiene construido al entrar. Decide su hoja de ruta"
              >
                <Seleccion name="entry_state" required defaultValue="idea">
                  {ESTADOS_ENTRADA.map((e) => (
                    <option key={e.valor} value={e.valor}>
                      {e.texto}
                    </option>
                  ))}
                </Seleccion>
              </Campo>

              <Campo
                etiqueta="Perfil tecnológico"
                ayuda="Decide qué dimensiones «si aplica» se activan"
              >
                <Seleccion name="tech_profile" required defaultValue="software">
                  {PERFILES.map((p) => (
                    <option key={p.valor} value={p.valor}>
                      {p.texto}
                    </option>
                  ))}
                </Seleccion>
              </Campo>

              <Campo etiqueta="Cohorte">
                <Seleccion name="cohort_id" defaultValue="">
                  <option value="">Sin cohorte</option>
                  {cohortes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Seleccion>
              </Campo>

              <Campo
                etiqueta="Liderazgo femenino"
                ayuda="Porcentaje en el equipo fundador"
                error={
                  !resultado.ok ? resultado.campos?.female_leadership_pct : undefined
                }
              >
                <Texto name="female_leadership_pct" inputMode="decimal" placeholder="75" />
              </Campo>
            </div>

            <Campo etiqueta="En una frase">
              <AreaTexto
                name="one_liner"
                rows={2}
                placeholder="Qué hace la compañía, para quién y con qué producto."
              />
            </Campo>

            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Constituida el">
                <Texto name="founded_on" type="date" />
              </Campo>
              <Campo etiqueta="Web">
                <Texto name="website" inputMode="url" placeholder="siren.es" />
              </Campo>
            </div>

            {/* Desde dónde parte: cambia qué se le pide y qué hito tiene delante */}
            <div className="border-t border-filete pt-4">
              <CamposSituacion errores={!resultado.ok ? resultado.campos : undefined} />
            </div>

            <div className="grid gap-4 border-t border-filete pt-4 sm:grid-cols-2">
              <Campo
                etiqueta="Hoja de ruta"
                ayuda="Opcional. También se puede diseñar después, desde la ficha"
              >
                <Seleccion name="roadmap_template" defaultValue="">
                  <option value="">Diseñarla más tarde</option>
                  {plantillas.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} · {p.etapas} tramos, {p.hitos} hitos
                    </option>
                  ))}
                </Seleccion>
              </Campo>

              <Campo
                etiqueta="Arranque de la hoja de ruta"
                ayuda="Desde aquí se encadenan los plazos"
              >
                <Texto name="roadmap_start" type="date" />
              </Campo>
            </div>

            <div>
              <Boton>Dar de alta</Boton>
            </div>

            <p className="text-xs text-metadato">
              Al darla de alta se crean su checklist de due diligence, las nueve
              secciones del business plan y los KPI que le corresponden por
              perfil. La plantilla de hoja de ruta, si se elige, se copia: a
              partir de ahí los tramos son de este proyecto y editarlas no toca
              la plantilla.
            </p>
          </>
        )}
      </Formulario>
    </Desplegable>
  );
}

export function FormularioCohorte() {
  return (
    <Desplegable titulo="Crear una cohorte">
      <Formulario accion={crearCohorte}>
        {(resultado) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo
                etiqueta="Nombre"
                error={!resultado.ok ? resultado.campos?.name : undefined}
              >
                <Texto name="name" required placeholder="Cohorte 2027" />
              </Campo>
              <Campo
                etiqueta="Objetivo de invertibles"
                ayuda="Cuántas compañías se espera que lleguen"
              >
                <Texto name="investable_target" inputMode="numeric" placeholder="2" />
              </Campo>
              <Campo etiqueta="Empieza">
                <Texto name="start_date" type="date" />
              </Campo>
              <Campo etiqueta="Termina">
                <Texto name="end_date" type="date" />
              </Campo>
            </div>
            <div>
              <Boton>Crear cohorte</Boton>
            </div>
          </>
        )}
      </Formulario>
    </Desplegable>
  );
}

export function QuitarAsignacion({
  profileId,
  companyId,
  memberRole,
}: {
  profileId: string;
  companyId: string;
  memberRole: string;
}) {
  return (
    <Formulario accion={quitarAsignacion} className="gap-0">
      {() => (
        <>
          <input type="hidden" name="profile_id" value={profileId} />
          <input type="hidden" name="company_id" value={companyId} />
          <input type="hidden" name="member_role" value={memberRole} />
          <button
            type="submit"
            className="accion accion-riesgo text-xs text-metadato"
          >
            quitar
          </button>
        </>
      )}
    </Formulario>
  );
}

/** Una celda editable que se guarda al perder el foco */
export function CeldaNumero({
  accion,
  id,
  campo,
  valor,
  paso = "1",
  min = "0",
  max,
  ancho = "w-16",
}: {
  accion: (formData: FormData) => Promise<import("@/lib/acciones/resultado").Resultado>;
  id: string;
  campo: string;
  valor: number;
  paso?: string;
  min?: string;
  max?: string;
  ancho?: string;
}) {
  return (
    <Formulario accion={accion} className="gap-0">
      {(resultado) => (
        <>
          <input type="hidden" name="id" value={id} />
          <Texto
            key={valor}
            name={campo}
            type="number"
            step={paso}
            min={min}
            max={max}
            defaultValue={valor}
            onBlur={(e) => {
              if (Number(e.currentTarget.value) !== valor) {
                e.currentTarget.form?.requestSubmit();
              }
            }}
            className={`${ancho} py-1 text-xs`}
            error={!resultado.ok}
          />
        </>
      )}
    </Formulario>
  );
}

export const guardarObjetivoAccion = guardarObjetivo;
export const guardarPesoDimensionAccion = guardarPesoDimension;
export const guardarPesoAreaAccion = guardarPesoArea;

export function FormularioUmbrales({
  tecnico,
  preparacion,
  runway,
}: {
  tecnico: number;
  preparacion: number;
  runway: number;
}) {
  return (
    <Formulario accion={guardarUmbrales} className="px-4 py-4">
      {(resultado) => (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Campo
              etiqueta="Score técnico mínimo"
              error={
                !resultado.ok ? resultado.campos?.score_tecnico_minimo : undefined
              }
            >
              <Texto
                name="score_tecnico_minimo"
                type="number"
                min="0"
                max="100"
                defaultValue={tecnico}
                required
              />
            </Campo>
            <Campo etiqueta="Preparación mínima">
              <Texto
                name="score_preparacion_minimo"
                type="number"
                min="0"
                max="100"
                defaultValue={preparacion}
                required
              />
            </Campo>
            <Campo etiqueta="Runway mínimo" ayuda="En meses">
              <Texto
                name="runway_minimo_meses"
                type="number"
                min="0"
                max="60"
                defaultValue={runway}
                required
              />
            </Campo>
          </div>
          <div>
            <Boton>Guardar umbrales</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

export function FormularioBandas({
  cortes,
}: {
  cortes: { inicio: number; desarrollo: number; consolidada: number };
}) {
  return (
    <Formulario accion={guardarBandas} className="px-4 py-4">
      {(resultado) => (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Campo etiqueta="Inicio hasta">
              <Texto
                name="inicio_hasta"
                type="number"
                min="0"
                max="100"
                defaultValue={cortes.inicio}
                required
              />
            </Campo>
            <Campo etiqueta="En desarrollo hasta">
              <Texto
                name="desarrollo_hasta"
                type="number"
                min="0"
                max="100"
                defaultValue={cortes.desarrollo}
                required
              />
            </Campo>
            <Campo etiqueta="Consolidada hasta">
              <Texto
                name="consolidada_hasta"
                type="number"
                min="0"
                max="100"
                defaultValue={cortes.consolidada}
                required
              />
            </Campo>
          </div>
          {!resultado.ok ? null : null}
          <div>
            <Boton>Guardar bandas</Boton>
          </div>
          <p className="text-xs text-metadato">
            De ahí arriba, «preparada». Estar en la banda alta no es lo mismo
            que ser invertible.
          </p>
        </>
      )}
    </Formulario>
  );
}

export function FilaTarifa({
  id,
  aplicada,
  mercado,
  fuente,
}: {
  id: string;
  aplicada: number;
  mercado: number;
  fuente: string | null;
}) {
  return (
    <Formulario accion={guardarTarifa} className="gap-0">
      {(resultado) => (
        <>
          <input type="hidden" name="id" value={id} />
          <div className="flex flex-wrap items-center gap-2">
            <Texto
              key={`a-${aplicada}`}
              name="applied_rate"
              type="number"
              step="5"
              min="0"
              defaultValue={aplicada}
              className="w-20 py-1 text-xs"
              error={!resultado.ok}
            />
            <span className="text-xs text-metadato">aplicada</span>
            <Texto
              key={`m-${mercado}`}
              name="market_rate"
              type="number"
              step="5"
              min="0"
              defaultValue={mercado}
              className="w-20 py-1 text-xs"
              error={!resultado.ok}
            />
            <span className="text-xs text-metadato">mercado</span>
            <Texto
              key={`f-${fuente ?? ""}`}
              name="source"
              aria-label="Fuente de la tarifa de mercado"
              placeholder="De dónde sale la de mercado"
              defaultValue={fuente ?? ""}
              className="w-72 max-w-full py-1 text-xs"
              error={!resultado.ok && Boolean(resultado.campos?.source)}
            />
            <Boton variante="secundario" className="py-1 text-xs">
              Guardar
            </Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

const EJES_MADUREZ = [
  { campo: "tecnologia", nombre: "Tecnología", ayuda: "El score técnico" },
  { campo: "gobierno", nombre: "Gobierno", ayuda: "El score de preparación" },
  { campo: "plan", nombre: "Plan", ayuda: "Hitos ya exigibles cumplidos" },
  { campo: "traccion", nombre: "Tracción", ayuda: "Ingreso frente al objetivo" },
  { campo: "solidez", nombre: "Solidez", ayuda: "Runway frente al mínimo" },
] as const;

/**
 * Pesos de los ejes de madurez.
 *
 * No hace falta que sumen cien: el índice se reparte sobre el peso de los
 * ejes que tienen datos, así que lo que cuenta es la proporción. Un eje a
 * cero queda fuera del cálculo sin desaparecer de la pantalla.
 */
export function FormularioPesosMadurez({
  pesos,
}: {
  pesos: Record<string, number>;
}) {
  const total = EJES_MADUREZ.reduce((t, e) => t + (pesos[e.campo] ?? 0), 0);

  return (
    <Formulario accion={guardarPesosMadurez} className="px-4 py-4">
      {() => (
        <>
          <div className="grid gap-4 sm:grid-cols-5">
            {EJES_MADUREZ.map((e) => (
              <Campo key={e.campo} etiqueta={e.nombre} ayuda={e.ayuda}>
                <Texto
                  name={e.campo}
                  type="number"
                  min="0"
                  max="100"
                  defaultValue={pesos[e.campo] ?? 0}
                  required
                />
              </Campo>
            ))}
          </div>
          <p className="text-xs text-metadato">
            Suman {total}. No tienen por qué sumar cien: cuenta la proporción
            entre ellos, porque el índice se reparte solo sobre los ejes que
            tienen datos. Un eje que no se mide no resta.
          </p>
          <div>
            <Boton>Guardar pesos</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/** Ingreso recurrente esperado en cada etapa: la referencia del eje de tracción */
export function FormularioObjetivosTraccion({
  objetivos,
}: {
  objetivos: Record<string, number>;
}) {
  return (
    <Formulario accion={guardarObjetivosTraccion} className="px-4 py-4">
      {() => (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            {ETAPAS.map((e) => (
              <Campo key={e.valor} etiqueta={e.texto} ayuda="MRR esperado, en euros">
                <Texto
                  name={e.valor}
                  type="number"
                  min="0"
                  step="500"
                  defaultValue={objetivos[e.valor] ?? 0}
                  required
                />
              </Campo>
            ))}
          </div>
          <div>
            <Boton>Guardar objetivos</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/**
 * El CV de una persona: adjuntarlo y abrirlo.
 *
 * Se guarda tal cual, sin extraer nada. La idea de que una IA lo leyera y
 * rellenara el cargo y las áreas se dejó para más adelante; esto resuelve
 * lo inmediato, que es no tener que buscar el CV en un correo de hace
 * meses cuando alguien pregunta quién es esta persona.
 */
/** El CV va a la carpeta de la persona, en el bucket `personas` */
const FICHERO_CV: CampoSubida[] = [
  {
    campo: "cv",
    clase: "cv",
    destino: (fd) => ({ clase: "cv", profileId: String(fd.get("profile_id")) }),
  },
];

export function CvDePersona({
  profileId,
  tieneCv,
}: {
  profileId: string;
  tieneCv: boolean;
}) {
  const [abierto, setAbierto] = useState(false);
  const [pendiente, empezar] = useTransition();
  const { progreso, conSubidas } = useSubidas();

  return (
    <div className="px-4 py-4">
      <div className="flex flex-wrap items-center gap-3">
        {tieneCv ? (
          <button
            type="button"
            disabled={pendiente}
            onClick={() =>
              empezar(async () => {
                const r = await abrirCv(profileId);
                if (r.ok && r.url) window.open(r.url, "_blank", "noopener");
              })
            }
            className="accion text-xs disabled:opacity-50"
          >
            <FileText aria-hidden="true" className="size-3.5 text-acento-texto" />
            {pendiente ? "Abriendo…" : "Abrir el CV"}
          </button>
        ) : (
          <p className="text-sm text-secundario">Sin CV adjunto.</p>
        )}

        {abierto ? null : (
          <button
            type="button"
            onClick={() => setAbierto(true)}
            className="accion text-xs"
          >
            {tieneCv ? "Subir otro" : "Adjuntar un CV"}
          </button>
        )}
      </div>

      {abierto ? (
        <div className="mt-3 border-t border-filete pt-3">
          <Formulario accion={conSubidas(subirCv, FICHERO_CV)} className="gap-3">
            {(resultado) => {
              const subido = resultado.ok && Boolean(resultado.mensaje);

              return (
                <>
                  <input type="hidden" name="profile_id" value={profileId} />

                  {subido ? null : (
                    <Campo
                      etiqueta="El fichero"
                      ayuda={`${textoLimite("cv")} Lo ve IWL y la propia persona`}
                      error={!resultado.ok ? resultado.campos?.cv : undefined}
                    >
                      <input
                        type="file"
                        name="cv"
                        required
                        accept=".pdf,.doc,.docx"
                        className="text-sm text-secundario file:mr-3 file:border file:border-filete file:bg-papel file:px-3 file:py-1.5 file:text-sm file:text-titular"
                      />
                    </Campo>
                  )}

                  <BarraSubida progreso={progreso} />
                  <div className="flex gap-2">
                    {subido ? null : <Boton>Adjuntar</Boton>}
                    <button
                      type="button"
                      onClick={() => setAbierto(false)}
                      className="rounded-full border border-filete bg-elevado px-4 py-2 text-sm text-secundario"
                    >
                      {subido ? "Hecho" : "Cancelar"}
                    </button>
                  </div>
                </>
              );
            }}
          </Formulario>
        </div>
      ) : null}
    </div>
  );
}

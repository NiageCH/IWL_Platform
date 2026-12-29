"use client";

import { useState } from "react";
import {
  archivarPersona,
  asignarACompania,
  borrarPersona,
  cambiarRol,
  corregirCorreo,
  crearPersona,
  editarPersona,
  fijarContrasena,
} from "@/lib/acciones/admin";
import { AreaTexto, Boton, Campo, Formulario, Seleccion, Texto } from "@/components/ui/formulario";

/*
 * Los formularios de Personas y accesos. Se abren todos en el panel lateral,
 * desde el menú ⋯ de cada persona (REVISION, 25 dic): ninguno se cierra solo,
 * porque todos contestan con un mensaje y algunos, con una contraseña.
 */

const ROLES = [
  { valor: "fundadora", texto: "Fundadora · solo su compañía" },
  { valor: "equipo_iwl", texto: "Equipo IWL · toda la cartera" },
  { valor: "admin_iwl", texto: "Dirección IWL · todo y la configuración" },
  { valor: "revisor_niage", texto: "Ingeniería Niage · compañías asignadas" },
  { valor: "mentor", texto: "Mentoría · compañías asignadas" },
  { valor: "lector_externo", texto: "Lectura externa" },
  { valor: "candidata", texto: "Candidata · se asigna desde el embudo" },
];

/*
 * El papel dentro de un proyecto, que no es el rol de la persona.
 *
 * La misma mentora coordina un proyecto y entra de apoyo en otro, y en cada
 * uno puede lo que su papel allí le deja. Por eso «mentoría» a secas ya no se
 * ofrece: no dice lo bastante.
 */
const PAPELES = [
  { valor: "fundadora", texto: "Equipo fundador" },
  { valor: "responsable_iwl", texto: "Responsable de IWL" },
  { valor: "revisor_niage", texto: "Revisora técnica de Niage" },
  { valor: "mentor_principal", texto: "Mentoría · coordina el proyecto" },
  { valor: "mentor_secundario", texto: "Mentoría · apoyo" },
];

const PERFILES_TARIFA = [
  "socio",
  "ingenieria",
  "senior",
  "especialista",
  "operacion",
  "mentor",
];

/**
 * Alta de persona.
 *
 * El rol dice qué puede hacer en la plataforma; la asignación, en qué
 * compañías. Un revisor de Niage sin asignación no ve nada, que es lo
 * correcto: el rol da capacidad, no acceso.
 */
export function FormularioPersona({
  companias,
}: {
  companias: Array<{ id: string; name: string }>;
}) {
  const [conCompania, setConCompania] = useState(false);

  return (
      <Formulario accion={crearPersona}>
        {(resultado) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo
                etiqueta="Correo"
                error={!resultado.ok ? resultado.campos?.email : undefined}
              >
                <Texto
                  name="email"
                  type="email"
                  required
                  error={!resultado.ok && Boolean(resultado.campos?.email)}
                />
              </Campo>

              <Campo
                etiqueta="Nombre"
                error={!resultado.ok ? resultado.campos?.full_name : undefined}
              >
                <Texto
                  name="full_name"
                  required
                  error={!resultado.ok && Boolean(resultado.campos?.full_name)}
                />
              </Campo>

              <Campo
                etiqueta="Apellidos"
                ayuda="Salen en las fichas, las actas y las firmas"
                error={!resultado.ok ? resultado.campos?.last_name : undefined}
              >
                <Texto name="last_name" autoComplete="off" />
              </Campo>

              <Campo etiqueta="Rol en la plataforma">
                <Seleccion name="role" required defaultValue="equipo_iwl">
                  {/* Los mentores tienen su propia alta, con su Acuerdo */}
                  {ROLES.filter((r) => r.valor !== "mentor").map((r) => (
                    <option key={r.valor} value={r.valor}>
                      {r.texto}
                    </option>
                  ))}
                </Seleccion>
              </Campo>

              <Campo etiqueta="Cargo" ayuda="En su organización, no en la plataforma">
                <Texto name="job_title" placeholder="Cofundadora y CEO" />
              </Campo>

              <Campo
                etiqueta="En qué entra"
                ayuda="Separadas por comas. Se usan al montar el equipo de un proyecto"
              >
                <Texto
                  name="expertise"
                  placeholder="Fondeo, Legal, Impacto social"
                />
              </Campo>

              <Campo
                etiqueta="Contraseña"
                ayuda="Si la dejas en blanco se genera una y se enseña al guardar"
                error={!resultado.ok ? resultado.campos?.password : undefined}
              >
                <Texto
                  name="password"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Se genera sola"
                  className="font-mono"
                />
              </Campo>

              <Campo etiqueta="Compañía" ayuda="Opcional: se puede asignar después">
                <Seleccion
                  name="company_id"
                  defaultValue=""
                  onChange={(e) => setConCompania(e.target.value !== "")}
                >
                  <option value="">Sin asignar</option>
                  {companias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Seleccion>
              </Campo>

              {conCompania ? (
                <Campo
                  etiqueta="Papel en esa compañía"
                  error={!resultado.ok ? resultado.campos?.member_role : undefined}
                >
                  <Seleccion name="member_role" defaultValue="fundadora">
                    {PAPELES.map((p) => (
                      <option key={p.valor} value={p.valor}>
                        {p.texto}
                      </option>
                    ))}
                  </Seleccion>
                </Campo>
              ) : null}
            </div>

            <div>
              <Boton>Dar de alta</Boton>
            </div>

            <p className="text-xs text-metadato">
              No se envía nada automáticamente. Pásale la contraseña que se
              enseña al guardar: entra con ella y la plataforma le pide
              cambiarla antes de nada.
            </p>
          </>
        )}
      </Formulario>
  );
}

/** Qué puede hacer en general. Dónde lo hace lo dicen sus proyectos */
export function CambiarRol({ profileId, rol, activa }: { profileId: string; rol: string; activa: boolean }) {
  return (
    <Formulario accion={cambiarRol}>
      {(resultado) => (
        <>
          <input type="hidden" name="profile_id" value={profileId} />
          <input type="hidden" name="is_active" value={activa ? "on" : "off"} />
          <Campo etiqueta="Rol en la plataforma" ayuda="Al cambiarlo puede pasar a la otra pestaña o a otro grupo">
            <Seleccion key={rol} name="role" defaultValue={rol} error={!resultado.ok}>
              {ROLES.map((r) => (
                <option key={r.valor} value={r.valor}>
                  {r.texto}
                </option>
              ))}
            </Seleccion>
          </Campo>
          <div>
            <Boton>Cambiar el rol</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/**
 * Asignar una persona a un proyecto.
 *
 * Con su papel allí y, si es mentoría, las horas acordadas y con qué tarifa
 * se valoran. Sin las horas acordadas no hay contra qué medir su dedicación,
 * y la aportación del programa se acaba sabiendo solo a posteriori.
 */
export function Asignar({
  profileId,
  companias,
}: {
  profileId: string;
  companias: Array<{ id: string; name: string }>;
}) {
  const [papel, setPapel] = useState("fundadora");
  const esMentoria = papel.startsWith("mentor");

  return (
    <Formulario accion={asignarACompania} className="gap-2">
      {(resultado) => (
        <>
          <input type="hidden" name="profile_id" value={profileId} />

          <div className="flex flex-wrap items-end gap-2">
            <Campo etiqueta="Compañía">
              <Seleccion
                name="company_id"
                required
                defaultValue=""
                className="py-1 text-xs"
              >
                <option value="" disabled>
                  Elige una
                </option>
                {companias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Seleccion>
            </Campo>

            <Campo etiqueta="Papel">
              <Seleccion
                name="member_role"
                required
                value={papel}
                onChange={(e) => setPapel(e.currentTarget.value)}
                className="py-1 text-xs"
              >
                {PAPELES.map((p) => (
                  <option key={p.valor} value={p.valor}>
                    {p.texto}
                  </option>
                ))}
              </Seleccion>
            </Campo>

            {esMentoria ? (
              <>
                <Campo etiqueta="Horas">
                  <Texto
                    name="assigned_hours"
                    type="number"
                    min="0"
                    step="5"
                    placeholder="120"
                    className="w-24 py-1 text-xs"
                  />
                </Campo>
                <Campo etiqueta="Tarifa">
                  <Seleccion
                    name="rate_profile"
                    defaultValue="especialista"
                    className="py-1 text-xs"
                  >
                    {PERFILES_TARIFA.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Seleccion>
                </Campo>
              </>
            ) : null}

            <Boton variante="secundario">Asignar</Boton>
          </div>

          {esMentoria ? (
            <>
              <div className="flex flex-wrap items-end gap-2">
                <Campo etiqueta="Desde" error={!resultado.ok ? resultado.campos?.starts_on : undefined}>
                  <Texto name="starts_on" type="date" className="py-1 text-xs" />
                </Campo>
                <Campo etiqueta="Hasta" error={!resultado.ok ? resultado.campos?.ends_on : undefined}>
                  <Texto name="ends_on" type="date" className="py-1 text-xs" />
                </Campo>
                <Campo etiqueta="En qué entra">
                  <Texto
                    name="title"
                    placeholder="Estrategia comercial"
                    className="py-1 text-xs"
                  />
                </Campo>
              </div>
              <p className="text-xs text-metadato">
                {papel === "mentor_principal"
                  ? "Quien coordina responde del avance del proyecto: puntúa el due diligence, confirma hitos y mueve el plan. Solo en este proyecto."
                  : "El apoyo ve el proyecto entero, imputa sus horas y cierra sus tareas. No puntúa ni confirma hitos."}
              </p>
            </>
          ) : null}
        </>
      )}
    </Formulario>
  );
}

/** Sus datos. El rol se cambia aparte, y el correo es su identidad y no se toca */
export function EditarPersona({
  persona,
}: {
  persona: {
    id: string;
    full_name: string | null;
    last_name: string | null;
    job_title: string | null;
    expertise: string[] | null;
    bio: string | null;
  };
}) {
  return (
    <div>
      <Formulario accion={editarPersona}>
        {(resultado) => (
          <>
            <input type="hidden" name="id" value={persona.id} />

            <div className="grid gap-4 sm:grid-cols-2">
              <Campo
                etiqueta="Nombre"
                error={!resultado.ok ? resultado.campos?.full_name : undefined}
              >
                <Texto name="full_name" defaultValue={persona.full_name ?? ""} required />
              </Campo>
              <Campo
                etiqueta="Apellidos"
                error={!resultado.ok ? resultado.campos?.last_name : undefined}
              >
                <Texto name="last_name" defaultValue={persona.last_name ?? ""} />
              </Campo>
              <Campo etiqueta="Cargo">
                <Texto name="job_title" defaultValue={persona.job_title ?? ""} />
              </Campo>
              <Campo etiqueta="En qué entra" ayuda="Separadas por comas">
                <Texto
                  name="expertise"
                  defaultValue={(persona.expertise ?? []).join(", ")}
                />
              </Campo>
            </div>

            <Campo etiqueta="Nota">
              <AreaTexto name="bio" rows={2} defaultValue={persona.bio ?? ""} />
            </Campo>

            <div className="flex gap-2">
              <Boton>Guardar</Boton>
            </div>
          </>
        )}
      </Formulario>
    </div>
  );
}

/** Archivar o devolver el acceso. Quien se archiva no entra, pero su trabajo sigue */
export function ArchivarPersona({ id, activa }: { id: string; activa: boolean }) {
  return (
    <Formulario accion={archivarPersona}>
      {() => (
        <>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="activa" value={activa ? "no" : "si"} />
          <p className="text-sm text-secundario">
            {activa
              ? "Deja de entrar. Sus horas, sus validaciones y sus tareas siguen llevando su nombre, y se le puede devolver el acceso cuando haga falta."
              : "No entra desde que se archivó. Al devolverle el acceso vuelve con su cuenta y sus proyectos de antes."}
          </p>
          <div>
            <Boton>{activa ? "Archivar" : "Devolver el acceso"}</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/**
 * Borrado real de una persona.
 *
 * Solo si no ha dejado rastro. Cuando lo tiene se explica por qué no se
 * puede: un botón deshabilitado sin motivo se lee como un fallo.
 */
export function BorrarPersona({
  persona,
}: {
  persona: { id: string; email: string; tiene_actividad: boolean };
}) {
  if (persona.tiene_actividad) {
    return (
      <span className="text-xs text-metadato">
        No se puede borrar: tiene trabajo a su nombre
      </span>
    );
  }

  return (
    <div>
      <Formulario accion={borrarPersona}>
        {(resultado) => (
          <>
            <input type="hidden" name="id" value={persona.id} />
            <input type="hidden" name="email" value={persona.email} />

            <p className="text-xs text-mal">
              Borra su cuenta y no tiene vuelta atrás. Solo se ofrece porque no
              ha dejado nada registrado.
            </p>

            <Campo
              etiqueta={`Escribe «${persona.email}» para confirmar`}
              error={!resultado.ok ? resultado.campos?.confirmacion : undefined}
            >
              <Texto name="confirmacion" autoComplete="off" required />
            </Campo>

            <div className="flex gap-2">
              <Boton>Borrar definitivamente</Boton>
            </div>
          </>
        )}
      </Formulario>
    </div>
  );
}

/**
 * Corregir el correo de alguien que no ha entrado nunca.
 *
 * Solo aparece hasta el primer acceso. Después el correo es su identidad y
 * cambiarlo la dejaría fuera, así que en su lugar se explica qué hacer: dar
 * de alta el nuevo y archivar este.
 */
export function CorregirCorreo({
  id,
  email,
  editable,
}: {
  id: string;
  email: string;
  editable: boolean;
}) {
  if (!editable) {
    return (
      <span className="text-xs text-metadato">
        El correo ya no se cambia: ha entrado con él
      </span>
    );
  }

  return (
    <div>
      <Formulario accion={corregirCorreo}>
        {(resultado) => (
          <>
            <input type="hidden" name="id" value={id} />

            <Campo
              etiqueta="Correo"
              ayuda="Se puede cambiar porque esta persona todavía no ha entrado"
              error={!resultado.ok ? resultado.campos?.email : undefined}
            >
              <Texto name="email" type="email" defaultValue={email} required />
            </Campo>

            <div className="flex gap-2">
              <Boton>Corregir</Boton>
            </div>
          </>
        )}
      </Formulario>
    </div>
  );
}

/**
 * Poner o restablecer la contraseña de alguien.
 *
 * Se enseña mientras se escribe, porque hay que copiarla para pasarla: una
 * contraseña que la dirección acaba de poner y no puede leer no sirve de
 * nada. Y hay un generador, porque quien da de alta a siete personas
 * seguidas se inventa siete variantes de la misma.
 *
 * La propia no se cambia desde aquí: va con la clave de servicio, que
 * invalida las sesiones de esa persona. Quien lo hiciera consigo se quedaría
 * fuera antes de leer la contraseña nueva. En el menú, a la suya le sale el
 * enlace a Mi cuenta.
 */
export function Contrasena({
  id,
  email,
  onCerrar,
}: {
  id: string;
  email: string;
  onCerrar: () => void;
}) {
  const [clave, setClave] = useState("");
  const [copiada, setCopiada] = useState(false);

  return (
    <div>
      {/*
        El panel NO se cierra solo al guardar.
      
        Lo hacía, y se llevaba por delante las dos únicas cosas que
        importaban: el acuse y la contraseña. Quien pulsaba «Generar» y
        luego «Guardar» veía cerrarse el panel sin más, y se quedaba con
        una cuenta cuya contraseña no sabía nadie. Parecía que no había
        funcionado; había funcionado del todo, que es peor.
      
        Ahora se queda puesto hasta que se pulsa Hecho, con la contraseña a
        la vista para copiarla o dictarla.
      */}
      <Formulario accion={fijarContrasena}>
        {(resultado) => {
          const guardada = resultado.ok && Boolean(resultado.mensaje);

          return (
            <>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="email" value={email} />

              <Campo
                etiqueta={guardada ? "Esta es la contraseña" : "Contraseña"}
                ayuda={
                  guardada
                    ? "Cópiala o dictala ahora. Al cerrar esto no se vuelve a enseñar."
                    : "Al menos 12 caracteres. Se queda a la vista hasta que cierres."
                }
                error={!resultado.ok ? resultado.campos?.password : undefined}
              >
                <div className="flex gap-2">
                  <Texto
                    name="password"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    minLength={12}
                    required
                    readOnly={guardada}
                    value={clave}
                    onChange={(e) => setClave(e.currentTarget.value)}
                    className="flex-1 font-mono"
                  />
                  {guardada ? (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(clave);
                        setCopiada(true);
                        setTimeout(() => setCopiada(false), 2000);
                      }}
                      className="shrink-0 rounded-full border border-filete bg-elevado px-3 py-2 text-xs text-secundario transition-colors hover:border-filete-fuerte hover:text-titular"
                    >
                      {copiada ? "Copiada" : "Copiar"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setClave(claveSugerida())}
                      className="shrink-0 rounded-full border border-filete bg-elevado px-3 py-2 text-xs text-secundario transition-colors hover:border-filete-fuerte hover:text-titular"
                    >
                      Generar
                    </button>
                  )}
                </div>
              </Campo>

              <div className="flex gap-2">
                {guardada ? null : <Boton>Guardar contraseña</Boton>}
                <button
                  type="button"
                  onClick={onCerrar}
                  className="rounded-full border border-filete bg-elevado px-4 py-2 text-sm text-secundario"
                >
                  {guardada ? "Hecho" : "Cancelar"}
                </button>
              </div>
            </>
          );
        }}
      </Formulario>
    </div>
  );
}

/** Tres palabras y un número: se dicta por teléfono sin deletrear */
function claveSugerida(): string {
  const palabras = [
    "faro", "duna", "brisa", "roble", "cauce", "sierra", "ambar", "junco",
    "vela", "musgo", "risco", "trigo", "nieve", "cala", "olmo", "surco",
    "greda", "helio", "lirio", "marea", "nardo", "prisma", "sauce", "vega",
  ];
  const azar = (n: number) => {
    const b = new Uint32Array(1);
    crypto.getRandomValues(b);
    return b[0] % n;
  };
  const tres = Array.from({ length: 3 }, () => palabras[azar(palabras.length)]);
  return `${tres.join("-")}-${10 + azar(90)}`;
}

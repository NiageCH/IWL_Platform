"use client";

import { useCallback, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { Handshake, Search, UserPlus } from "lucide-react";
import { AltaMentor } from "@/components/formularios/mentor";
import { MenuAcciones, type AccionMenu } from "@/components/menu-acciones";
import { QuitarAsignacion } from "@/components/formularios/admin";
import {
  ArchivarPersona,
  Asignar,
  BorrarPersona,
  CambiarRol,
  Contrasena,
  CorregirCorreo,
  EditarPersona,
  FormularioPersona,
} from "@/components/formularios/personas";
import { Estado } from "@/components/ui/estado";
import { PanelLateral } from "@/components/ui/panel-lateral";
import { Avatar, EnlaceLinkedin } from "@/components/ui/persona";
import { Bloque, Etiqueta, Metadato, SinDatos, TituloBloque } from "@/components/ui/primitivas";
import { papel } from "@/lib/etiquetas";
import {
  agruparPorProyecto,
  coincide,
  esInterna,
  estadoPersona,
  estadoProyecto,
  FILTROS_PROYECTO,
  GRUPOS_INTERNOS,
  nombreRol,
  pasaFiltro,
  sinProyecto,
  type FiltroProyecto,
  type PersonaLista,
  type ProyectoLista,
} from "@/lib/personas";
import { fecha } from "@/lib/utils";

type Accion = "editar" | "rol" | "proyectos" | "contrasena" | "correo" | "archivar" | "borrar";
type Pestana = "internos" | "fundadoras";

const TITULOS: Record<Accion, string> = {
  editar: "Editar los datos",
  rol: "Cambiar el rol",
  proyectos: "Sus proyectos",
  contrasena: "Contraseña",
  correo: "Corregir el correo",
  archivar: "Acceso",
  borrar: "Borrar la cuenta",
};

/* La pestaña abierta vive en la dirección, para poder enlazarla */
const alCambiar = (avisar: () => void) => {
  window.addEventListener("hashchange", avisar);
  return () => window.removeEventListener("hashchange", avisar);
};
const laDeLaDireccion = (): Pestana => (window.location.hash === "#fundadoras" ? "fundadoras" : "internos");

/**
 * Personas y accesos: dos pestañas, Internos y Fundadoras (REVISION, 25 dic).
 *
 * El panel cuelga de aquí y no de cada fila: al cambiar el rol o archivar,
 * la persona puede pasar a otro grupo o a otra pestaña, y un panel dentro de
 * su fila se desmontaría con el acuse —o con la contraseña— dentro.
 */
export function PersonasYAccesos({
  personas,
  proyectos,
  asignables,
}: {
  personas: PersonaLista[];
  proyectos: ProyectoLista[];
  /** Los proyectos a los que se puede asignar a alguien */
  asignables: Array<{ id: string; name: string }>;
}) {
  const pestana = useSyncExternalStore(alCambiar, laDeLaDireccion, () => "internos" as const);
  const [busqueda, setBusqueda] = useState("");
  const [abierto, setAbierto] = useState<{ id: string; accion: Accion } | "alta" | "mentor" | null>(null);
  const cerrar = useCallback(() => setAbierto(null), []);

  const internas = personas.filter((p) => esInterna(p.role));
  const fundadoras = personas.filter((p) => !esInterna(p.role));
  const conPersona = typeof abierto === "object" ? abierto : null;
  const elegida = conPersona ? personas.find((p) => p.id === conPersona.id) : undefined;
  const accion = conPersona?.accion ?? null;
  const abrir = (id: string, a: Accion) => setAbierto({ id, accion: a });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Internos y fundadoras" className="flex flex-wrap gap-2">
          {(
            [
              ["internos", "Internos", internas.length],
              ["fundadoras", "Fundadoras", fundadoras.length],
            ] as const
          ).map(([valor, nombre, cuantas]) => (
            <a
              key={valor}
              href={`#${valor}`}
              aria-current={pestana === valor ? "page" : undefined}
              onClick={() => setBusqueda("")}
              className={`pestana ${pestana === valor ? "pestana-activa" : ""}`}
            >
              {nombre} <span className="cifra text-xs">{cuantas}</span>
            </a>
          ))}
        </nav>

        <label className="relative w-full sm:w-72">
          <span className="sr-only">Buscar por nombre o correo</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-metadato"
          />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.currentTarget.value)}
            placeholder="Nombre o correo"
            className="w-full rounded-full border border-filete bg-papel py-2 pr-3 pl-9 text-sm text-titular placeholder:text-metadato"
          />
        </label>
      </div>

      {pestana === "internos" ? (
        <Internos personas={internas} busqueda={busqueda} limpiar={() => setBusqueda("")} abrir={abrir} alta={() => setAbierto("alta")} altaMentor={() => setAbierto("mentor")} />
      ) : (
        <Fundadoras personas={fundadoras} proyectos={proyectos} busqueda={busqueda} limpiar={() => setBusqueda("")} abrir={abrir} />
      )}

      <PanelLateral abierto={abierto === "alta"} titulo="Dar de alta a una persona" onCerrar={cerrar} fijo>
        <FormularioPersona companias={asignables} />
      </PanelLateral>

      <PanelLateral abierto={abierto === "mentor"} titulo="Dar de alta a un mentor" onCerrar={cerrar} fijo>
        <AltaMentor />
      </PanelLateral>

      <PanelLateral
        abierto={Boolean(elegida)}
        titulo={accion && elegida ? `${TITULOS[accion]} · ${elegida.nombre}` : ""}
        onCerrar={cerrar}
        fijo={accion === "contrasena"}
      >
        {elegida && accion ? (
          <div key={`${elegida.id}-${accion}`}>
            <FormularioDe persona={elegida} accion={accion} asignables={asignables} onCerrar={cerrar} />
          </div>
        ) : null}
      </PanelLateral>
    </div>
  );
}

function FormularioDe({
  persona: p,
  accion,
  asignables,
  onCerrar,
}: {
  persona: PersonaLista;
  accion: Accion;
  asignables: Array<{ id: string; name: string }>;
  onCerrar: () => void;
}) {
  switch (accion) {
    case "editar":
      return <EditarPersona persona={p} />;
    case "rol":
      return <CambiarRol profileId={p.id} rol={p.role} activa={p.activa} />;
    case "contrasena":
      return <Contrasena id={p.id} email={p.email} onCerrar={onCerrar} />;
    case "correo":
      return <CorregirCorreo id={p.id} email={p.email} editable={!p.haEntrado} />;
    case "archivar":
      return <ArchivarPersona id={p.id} activa={p.activa} />;
    case "borrar":
      return <BorrarPersona persona={{ id: p.id, email: p.email, tiene_actividad: p.tieneActividad }} />;
    case "proyectos":
      return (
        <div className="flex flex-col gap-6">
          {p.asignaciones.length === 0 ? (
            <p className="text-sm text-secundario">{sinAsignar(p.role)}</p>
          ) : (
            <ul className="divide-y divide-filete">
              {p.asignaciones.map((a) => (
                <li key={`${a.company_id}-${a.member_role}`} className="flex items-center gap-3 py-2">
                  <span className="min-w-0 flex-1 text-sm text-titular">{a.company_name}</span>
                  <Etiqueta>{papel(a.member_role)}</Etiqueta>
                  <QuitarAsignacion profileId={p.id} companyId={a.company_id} memberRole={a.member_role} />
                </li>
              ))}
            </ul>
          )}
          {p.mentor && !p.mentor.acuerdo ? (
            <p className="text-sm text-secundario">
              No se le puede asignar ninguna compañía hasta que su Acuerdo de mentor esté firmado por las dos partes.{" "}
              <Link href={`/admin/personas/${p.id}#acuerdo-mentor`} className="enlace text-acento-texto">
                Ver cómo va
              </Link>
            </p>
          ) : p.activa ? (
            <Asignar profileId={p.id} companias={asignables} />
          ) : (
            <p className="text-sm text-secundario">Para asignarle otro proyecto, devuélvele antes el acceso.</p>
          )}
        </div>
      );
  }
}

const sinAsignar = (rol: string) =>
  rol === "admin_iwl" || rol === "equipo_iwl"
    ? "Sin proyectos asignados. No le hacen falta: IWL ve toda la cartera."
    : "Sin proyectos asignados, así que no ve ninguna compañía.";

function Chips<T extends string>({
  rotulo,
  opciones,
  valor,
  elegir,
}: {
  rotulo: string;
  opciones: Array<{ valor: T; nombre: string; cuantos: number }>;
  /** Nulo mientras se busca: la búsqueda mira la pestaña entera */
  valor: T | null;
  elegir: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={rotulo} className="flex flex-wrap gap-2">
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          aria-pressed={valor === o.valor}
          onClick={() => elegir(o.valor)}
          className={`pestana ${valor === o.valor ? "pestana-activa" : ""}`}
        >
          {o.nombre} <span className="cifra text-xs">{o.cuantos}</span>
        </button>
      ))}
    </div>
  );
}

function Internos({
  personas,
  busqueda,
  limpiar,
  abrir,
  alta,
  altaMentor,
}: {
  personas: PersonaLista[];
  busqueda: string;
  limpiar: () => void;
  abrir: (id: string, a: Accion) => void;
  alta: () => void;
  altaMentor: () => void;
}) {
  const [rol, setRol] = useState<string>("todos");
  const buscando = busqueda.trim() !== "";
  const grupos = GRUPOS_INTERNOS.filter((g) => buscando || rol === "todos" || g.rol === rol)
    .map((g) => ({ ...g, personas: personas.filter((p) => p.role === g.rol && coincide(p, busqueda)) }))
    .filter((g) => g.personas.length > 0);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Chips
          rotulo="Filtrar por papel"
          valor={buscando ? null : rol}
          elegir={(v) => {
            limpiar();
            setRol(v);
          }}
          opciones={[
            { valor: "todos", nombre: "Todos", cuantos: personas.length },
            ...GRUPOS_INTERNOS.map((g) => ({
              valor: g.rol as string,
              nombre: g.nombre,
              cuantos: personas.filter((p) => p.role === g.rol).length,
            })),
          ]}
        />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={altaMentor} className="accion text-sm font-medium text-titular">
            <Handshake aria-hidden="true" className="size-4 text-acento-texto" />
            Dar de alta a un mentor
          </button>
          <button type="button" onClick={alta} className="accion text-sm font-medium text-titular">
            <UserPlus aria-hidden="true" className="size-4 text-acento-texto" />
            Dar de alta a una persona
          </button>
        </div>
      </div>

      <p className="text-sm text-secundario">
        El <strong className="font-medium text-titular">rol</strong> dice qué puede hacer una persona; la{" "}
        <strong className="font-medium text-titular">asignación</strong>, en qué proyectos. Son cosas distintas: una
        revisora de Niage sin asignación no ve nada, y la misma mentora coordina un proyecto y entra de apoyo en otro.
      </p>

      {grupos.length === 0 ? <Vacio buscando={buscando} otra="Fundadoras" /> : null}
      {grupos.map((g) => (
        <Bloque key={g.rol}>
          <TituloBloque accion={<Cuantas n={g.personas.length} />}>{g.nombre}</TituloBloque>
          <ul className="divide-y divide-filete">
            {g.personas.map((p) => (
              <Fila key={p.id} p={p} abrir={abrir}>
                <Proyectos p={p} />
              </Fila>
            ))}
          </ul>
        </Bloque>
      ))}
    </>
  );
}

function Fundadoras({
  personas,
  proyectos,
  busqueda,
  limpiar,
  abrir,
}: {
  personas: PersonaLista[];
  proyectos: ProyectoLista[];
  busqueda: string;
  limpiar: () => void;
  abrir: (id: string, a: Accion) => void;
}) {
  const [filtro, setFiltro] = useState<FiltroProyecto>("en_curso");
  const buscando = busqueda.trim() !== "";
  const todos = agruparPorProyecto(personas, proyectos);
  const grupos = todos
    .filter((g) => buscando || pasaFiltro(g.situacion, filtro))
    .map((g) => ({ ...g, personas: g.personas.filter((p) => coincide(p, busqueda)) }))
    .filter((g) => g.personas.length > 0);

  // Buscando salen todos los grupos: quien venía de una descartada ya está en el suyo
  const sueltas = sinProyecto(personas, proyectos).filter(
    ({ persona, descartado }) =>
      coincide(persona, busqueda) && (buscando ? descartado === null : filtro === "en_curso"),
  );

  return (
    <>
      <Chips
        rotulo="Filtrar por estado del proyecto"
        valor={buscando ? null : filtro}
        elegir={(v) => {
          limpiar();
          setFiltro(v);
        }}
        opciones={FILTROS_PROYECTO.map((f) => ({
          ...f,
          cuantos: todos.filter((g) => pasaFiltro(g.situacion, f.valor)).length,
        }))}
      />

      {grupos.length === 0 && sueltas.length === 0 ? (
        buscando ? (
          <Vacio buscando otra="Internos" />
        ) : (
          <Bloque>
            <SinDatos>
              Ningún proyecto con cuentas en este estado. La cuenta de una fundadora se crea al preseleccionarla, desde
              el Embudo.
            </SinDatos>
          </Bloque>
        )
      ) : null}

      {grupos.map(({ proyecto, personas: suyas }) => (
        <Bloque key={proyecto.id}>
          <TituloBloque accion={<Estado {...estadoProyecto(proyecto)} />}>
            <Link href={`/cartera/${proyecto.slug}`} className="enlace">
              {proyecto.name}
            </Link>
          </TituloBloque>
          <ul className="divide-y divide-filete">
            {suyas.map((p) => (
              <Fila key={p.id} p={p} abrir={abrir} />
            ))}
          </ul>
        </Bloque>
      ))}

      {sueltas.length > 0 ? (
        <Bloque>
          <TituloBloque accion={<Cuantas n={sueltas.length} />}>Sin proyecto</TituloBloque>
          <ul className="divide-y divide-filete">
            {sueltas.map(({ persona, descartado }) => (
              <Fila key={persona.id} p={persona} abrir={abrir}>
                <p className="text-xs text-metadato">
                  {descartado
                    ? `Su proyecto, ${descartado}, se descartó. Puedes archivar su cuenta o asignarle otro.`
                    : "Sin proyecto asignado, así que no ve nada. Asígnale uno o archiva su cuenta."}
                </p>
              </Fila>
            ))}
          </ul>
        </Bloque>
      ) : null}
    </>
  );
}

const Cuantas = ({ n }: { n: number }) => (
  <Metadato>
    {n} {n === 1 ? "persona" : "personas"}
  </Metadato>
);

function Vacio({ buscando, otra }: { buscando: boolean; otra: string }) {
  return (
    <Bloque>
      <SinDatos>
        {buscando
          ? `Nadie con ese nombre o correo en esta pestaña. Prueba en ${otra}.`
          : "Nadie con este papel. Se añade con «Dar de alta», arriba."}
      </SinDatos>
    </Bloque>
  );
}

/** Dónde está y con qué papel. Las horas y las fechas, en su ficha */
function Proyectos({ p }: { p: PersonaLista }) {
  if (p.asignaciones.length === 0) {
    // A dirección y al equipo no les hace falta, y decirlo en cada fila es ruido
    return p.role === "admin_iwl" || p.role === "equipo_iwl" ? null : (
      <p className="text-xs text-metadato">{sinAsignar(p.role)}</p>
    );
  }
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {p.asignaciones.map((a) => (
        <li key={`${a.company_id}-${a.member_role}`} className="flex items-center gap-2">
          <Link href={`/cartera/${a.company_slug}`} className="enlace text-sm text-cuerpo">
            {a.company_name}
          </Link>
          <Etiqueta>{papel(a.member_role)}</Etiqueta>
        </li>
      ))}
    </ul>
  );
}

function Fila({
  p,
  abrir,
  children,
}: {
  p: PersonaLista;
  abrir: (id: string, a: Accion) => void;
  children?: ReactNode;
}) {
  const acciones: AccionMenu[] = [
    { texto: "Editar los datos", alPulsar: () => abrir(p.id, "editar") },
    { texto: "Cambiar el rol", alPulsar: () => abrir(p.id, "rol") },
    { texto: "Sus proyectos", alPulsar: () => abrir(p.id, "proyectos") },
    p.esMia
      ? { texto: "Tu contraseña, en Mi cuenta", href: "/perfil" }
      : {
          texto: p.haEntrado ? "Restablecer contraseña" : "Poner contraseña",
          alPulsar: () => abrir(p.id, "contrasena"),
        },
    { texto: "Corregir el correo", alPulsar: () => abrir(p.id, "correo") },
    { texto: p.activa ? "Archivar" : "Devolver el acceso", alPulsar: () => abrir(p.id, "archivar") },
    { texto: "Borrar", riesgo: true, alPulsar: () => abrir(p.id, "borrar") },
  ];

  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <Avatar nombre={p.nombre} foto={p.foto} tamano="sm" />
      <div className="flex min-w-0 flex-1 flex-col gap-2 md:flex-row md:items-start md:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link
              href={`/admin/personas/${p.id}`}
              className="enlace enlace-destacado text-sm font-medium text-titular"
            >
              {p.nombre}
            </Link>
            <EnlaceLinkedin url={p.linkedin_url} nombre={p.nombre} className="-ml-2" />
            <Etiqueta>{nombreRol(p.role)}</Etiqueta>
            {p.job_title ? <span className="text-xs text-secundario">{p.job_title}</span> : null}
          </div>
          <span className="text-xs break-all text-metadato">{p.email}</span>
          {children}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 md:justify-end">
          <Metadato>{p.ultimoAcceso ? `Último acceso: ${fecha(p.ultimoAcceso)}` : "Sin accesos"}</Metadato>
          <Estado {...estadoPersona(p)} />
        </div>
      </div>
      <MenuAcciones rotulo={`Acciones de ${p.nombre}`} acciones={acciones} />
    </li>
  );
}

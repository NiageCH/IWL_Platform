import { CalendarClock, ShieldAlert, Target, Wallet } from "lucide-react";
import { ESTADIOS, conAcuerdoFirmado, esEstadio, etiquetaEtapa } from "@/lib/estadios";
import type { ReactNode } from "react";
import Link from "next/link";
import { ChipCompania } from "@/components/chip-compania";
import { redirect } from "next/navigation";
import { esIwl, personaActual } from "@/lib/supabase/servidor";
import { capacidades } from "@/lib/permisos";
import { leerCartera } from "@/lib/datos/cartera";
import {
  Bloque,
  Cifra,
  Metadato,
  Semaforo,
  SinDatos,
  TituloBloque,
} from "@/components/ui/primitivas";
import { Chispa, Movimiento } from "@/components/evolucion";
import { Embudo, MapaIntervencion } from "@/components/cohorte";
import {
  EvolucionCohorte,
  HallazgosPorSeveridad,
  RadaresCohorte,
  RunwayCohorte,
} from "@/components/graficos-cohorte";
import { bandaDe } from "@/lib/datos/cohorte";
import { cn, euros, numero, porcentaje } from "@/lib/utils";
import { DistintivoDemo } from "@/components/ui/distintivo-demo";
import { leerAltasEnCurso, leerAvisos, leerAvisosParaMi } from "@/lib/datos/onboarding";
import { leerRevisionesComite, leerSinActa } from "@/lib/datos/comite";
import { AvisosDireccion, AvisosParaMi, HitosPorRevisar } from "@/components/vistas/alta";
import { leerHitosPorRevisar } from "@/lib/datos/ruta";
import { leerHitosVencidosDeMisCompanias } from "@/lib/datos/le-toca";
import { describirSituacion } from "@/lib/societario";
import { leerEnEntrada, porConvocar, porProponer } from "@/lib/datos/entrada";
import { PreseleccionadasQueMentorizas } from "@/components/vistas/en-entrada";

export const metadata = { title: "Cartera · Plataforma IWL" };

/**
 * Dashboard de cohorte (§4.7): una fila por compañía con estadio, semáforo,
 * scores, último update, runway e hitos.
 *
 * Debajo, el embudo hacia invertible con el objetivo interno de la cohorte.
 */
/**
 * Un dato de la fila: la cifra y su rótulo debajo.
 *
 * Sin ancho propio: va en una fila que envuelve, así que se coloca solo
 * donde haya sitio. Fijarle un ancho era lo que rompía la lista en las
 * ventanas intermedias.
 */
function DatoFila({
  etiqueta,
  pie,
  children,
}: {
  etiqueta: string;
  pie?: string;
  children: ReactNode;
}) {
  return (
    <span className="flex flex-col">
      <span className="cifra text-sm text-titular">{children}</span>
      <span className="text-[0.6875rem] leading-tight text-metadato">
        {etiqueta}
      </span>
      {pie ? (
        <span className="text-[0.6875rem] leading-tight text-secundario">
          {pie}
        </span>
      ) : null}
    </span>
  );
}

export default async function Cartera() {
  const persona = await personaActual();
  if (!persona) redirect("/entrar");
  /*
   * Quién entra aquí sale de la capacidad, no de una lista de roles con su
   * excepción escrita a mano. Lo que cada quien ve dentro lo filtra RLS:
   * un revisor o un mentor solo tienen sus compañías asignadas.
   */
  if (!capacidades(persona.role).verCartera) redirect("/");

  const {
    companias,
    logos,
    cohorte,
    bandas,
    mapa,
    tramos,
    lectura,
    evolucion,
    severidades,
    radares,
    runway,
    compromisos,
    invertibles,
  } = await leerCartera();

  /*
   * Lo que espera a dirección va arriba del todo, y también con la cartera
   * vacía: justo cuando se está cargando la primera compañía es cuando más
   * importa saber si su fundadora ha entrado.
   */
  const esDireccion = persona.role === "admin_iwl";
  const [avisos, altas, revisiones, sinActa] = esDireccion
    ? await Promise.all([leerAvisos(), leerAltasEnCurso(), leerRevisionesComite(), leerSinActa()])
    : [[], [], [], []];
  const [paraMi, enEntrada, porRevisar, vencidos] = await Promise.all([
    leerAvisosParaMi(persona.id, !esDireccion && esIwl(persona.role)),
    // Dirección, por sus avisos; la mentora, por sus preseleccionadas
    esDireccion || persona.role === "mentor" ? leerEnEntrada() : Promise.resolve([]),
    leerHitosPorRevisar({ id: persona.id, role: persona.role }),
    leerHitosVencidosDeMisCompanias(persona.id),
  ]);
  /*
   * Lo de arriba del todo: lo que espera a alguien. Las preseleccionadas no
   * son de la cartera (REVISION, 23 dic): IWL las ve en el Embudo, y la
   * mentora, que no ve el Embudo, en su bloque aparte.
   */
  const paraDireccion = (
    <>
      {/* Un hito entregado ya está en «Hitos por revisar»; su aviso es para el correo diario */}
      <AvisosParaMi avisos={paraMi.filter((a) => a.tipo !== "hito_entregado")} calculados={vencidos} />
      <HitosPorRevisar hitos={porRevisar} />
      {esDireccion ? (
        <AvisosDireccion
          avisos={avisos.filter((a) => a.tipo !== "hito_entregado")}
          altas={altas}
          revisiones={revisiones}
          sinActa={sinActa}
          convocatorias={porConvocar(enEntrada)}
          propuestas={porProponer(enEntrada)}
        />
      ) : null}
      {persona.role === "mentor" ? <PreseleccionadasQueMentorizas filas={enEntrada} /> : null}
    </>
  );

  if (companias.length === 0) {
    return (
      <main className="mx-auto w-full max-w-6xl px-6 py-8">
        {paraDireccion}
        <Bloque>
          <TituloBloque>Cartera</TituloBloque>
          <SinDatos>No hay compañías asignadas todavía.</SinDatos>
        </Bloque>
      </main>
    );
  }

  const conCriticos = companias.filter((c) =>
    c.hallazgos.some((h) => h.severidad === "critico"),
  ).length;
  const runwayBajo = companias.filter(
    (c) => c.kpis.derivados.runway_meses !== null && c.kpis.derivados.runway_meses < 6,
  ).length;

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-10 lg:px-10">
      {/*
        El titular, grande y sin el filete lateral.
        
        Era del tamaño de un subtítulo y llevaba una raya de acento al lado,
        que es el recurso que usaba toda la interfaz para señalar dónde
        empieza algo. Un panel se orienta por el tamaño del titular, no por
        una marca decorativa.
      */}
      {paraDireccion}

      <header className="mb-8">
        <h1 className="titular-marca text-3xl text-titular sm:text-4xl">
          {cohorte?.name ?? "Cartera"}
        </h1>
        <p className="mt-2 max-w-3xl text-base leading-relaxed text-secundario">
          {lectura}
        </p>
        <p className="mt-3 text-sm text-metadato">
          {companias.length}{" "}
          {companias.length === 1 ? "compañía en seguimiento" : "compañías en seguimiento"}
        </p>
      </header>

      <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Bloque elevacion={2} className="p-6">
          <Cifra
            destacada
            icono={Target}
            tono="acento"
            etiqueta="Invertibles"
            // Las graduadas de la cohorte: invertible desde el 23 nov (REVISION, 24 nov)
            valor={String(invertibles)}
            nota={
              cohorte?.investable_target
                ? `Graduadas · objetivo de cohorte: ${cohorte.investable_target}`
                : "Graduadas · sin objetivo fijado"
            }
          />
        </Bloque>
        <Bloque className="p-6">
          <Cifra
            icono={ShieldAlert}
            tono="mal"
            etiqueta="Con hallazgo crítico"
            valor={numero(conCriticos)}
            nota="Bloquea el estado invertible"
          />
        </Bloque>
        <Bloque className="p-6">
          <Cifra
            icono={Wallet}
            etiqueta="Runway bajo umbral"
            valor={numero(runwayBajo)}
            nota="Menos de 6 meses"
          />
        </Bloque>
        <Bloque className="p-6">
          <Cifra
            icono={CalendarClock}
            etiqueta="Updates pendientes"
            valor={numero(companias.filter((c) => !c.updateAlDia).length)}
            nota="Del mes en curso"
          />
        </Bloque>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Bloque>
          <TituloBloque accion={<Metadato>Media de la cohorte</Metadato>}>
            Preparación en el tiempo
          </TituloBloque>
          <EvolucionCohorte puntos={evolucion} />
        </Bloque>

        <Bloque>
          <TituloBloque accion={<Metadato>Abiertos ahora</Metadato>}>
            Hallazgos por severidad
          </TituloBloque>
          <HallazgosPorSeveridad filas={severidades} />
        </Bloque>
      </div>

      <Bloque className="mb-6">
        <TituloBloque accion={<Metadato>Umbral en 6 meses</Metadato>}>
          Meses de caja
        </TituloBloque>
        <RunwayCohorte filas={runway} />
      </Bloque>

      <Bloque>
        <TituloBloque accion={<Metadato>Una por compañía</Metadato>}>
          Cohorte
        </TituloBloque>

        {/*
          Lista, no tabla de nueve columnas.

          La tabla obligaba a 860 px de ancho mínimo y aun así partía los
          nombres en dos y tres líneas. Nueve cifras en fila no se comparan:
          se recorren. Aquí cada compañía es una fila con aire, con lo que
          identifica a la izquierda, lo que mide en el centro y su estado a
          la derecha; lo secundario se retira en pantallas estrechas en vez
          de empujar una barra de desplazamiento horizontal.
        */}
        <ul className="divide-y divide-filete">
          {companias.map((c) => (
            /*
             * Dos líneas, y ninguna con anchos fijos.
             *
             * Antes era una rejilla de siete columnas en rem. Sumaban unos
             * 936 px que, con los 256 de la barra lateral, pedían 1192 de
             * ventana: entre 1024 —donde aparece la barra— y esa cifra, las
             * columnas se aplastaban por debajo de su contenido y los
             * textos se solapaban. Un ancho fijo siempre acaba encontrando
             * una ventana donde no cabe.
             *
             * Arriba, quién es y cómo está. Abajo, lo que mide, que fluye y
             * envuelve según haya sitio. Aguanta cualquier ancho sin
             * columnas mágicas.
             */
            <li key={c.compania.id} className="fila-enlace px-5 py-4">
              <div className="flex items-center gap-3">
<ChipCompania
                  nombre={c.compania.name}
                  logo={logos.get(c.compania.logo_path ?? "")}
                />

                <span className="min-w-0 flex-1">
                  <Link
                    href={`/cartera/${c.compania.slug}`}
                    className="enlace enlace-destacado block truncate font-medium text-titular"
                  >
                    {c.compania.name}
                  </Link>
                  <span className="block truncate text-xs text-metadato">
                    {/* Estadio y etapa, del estadio y no de las vías antiguas (REVISION, 23 nov) */}
                    {esEstadio(c.compania.entry_state)
                      ? `${ESTADIOS[c.compania.entry_state]} · ${etiquetaEtapa(c.compania.entry_state, conAcuerdoFirmado(c.compania.annexes))}`
                      : "Sin estadio"}
                    {describirSituacion(c.compania) ? ` · ${describirSituacion(c.compania)}` : ""}
                  </span>
                  {c.compania.is_demo ? (
                    <span className="mt-1 block">
                      <DistintivoDemo />
                    </span>
                  ) : null}
                </span>

                <Semaforo estado={c.semaforo.estado} motivo={c.semaforo.motivo} />

                {/*
                  El segundo punto de entrada de la fila, y un enlace de
                  verdad: así funciona el clic derecho, la rueda del ratón y
                  el teclado.
                */}
                <Link
                  href={`/cartera/${c.compania.slug}`}
                  aria-label={`Abrir ${c.compania.name}`}
                  className="flecha cifra shrink-0 px-1 text-acento-texto"
                >
                  →
                </Link>
              </div>

              {/* Lo que mide, sangrado bajo el nombre */}
              <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 pl-11">
                <DatoFila etiqueta="Técnico">
                  {numero(c.scoreTecnico.valor, 1)}
                </DatoFila>
                <DatoFila
                  etiqueta="Preparación"
                  pie={bandaDe(c.scorePreparacion.valor, bandas).nombre}
                >
                  {numero(c.scorePreparacion.valor, 1)}
                </DatoFila>
                <DatoFila etiqueta="Runway">
                  {c.kpis.derivados.runway_meses === null
                    ? "—"
                    : `${numero(c.kpis.derivados.runway_meses, 1)} m`}
                </DatoFila>
                <DatoFila etiqueta="MRR">{euros(c.kpis.valores.mrr)}</DatoFila>
                <DatoFila etiqueta="Último update">
                  {c.kpis.periodo?.slice(0, 7) ?? "—"}
                </DatoFila>

                <span className="flex items-center gap-2">
                  {c.movimiento && c.movimiento.seriePreparacion.length > 1 ? (
                    <Chispa valores={c.movimiento.seriePreparacion} />
                  ) : null}
                  <Movimiento
                    delta={c.movimiento?.deltaPreparacion ?? null}
                    sufijo=""
                  />
                </span>
              </div>
            </li>
          ))}
        </ul>
      </Bloque>

      <div className="mt-6 flex flex-col gap-6">
        <Embudo tramos={tramos} objetivo={cohorte?.investable_target ?? null} />
        <MapaIntervencion mapa={mapa} />

        <Bloque>
          <TituloBloque accion={<Metadato>Nivel frente al objetivo de su etapa</Metadato>}>
            Scorecards de la cohorte
          </TituloBloque>
          <RadaresCohorte companias={radares} />
        </Bloque>

        {compromisos.length > 0 ? (
          <Bloque>
            <TituloBloque accion={<Metadato>Entregado sobre comprometido</Metadato>}>
              Compromiso de IWL
            </TituloBloque>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-sm">
                <thead>
                  <tr className="border-b border-filete text-left">
                    <th className="px-4 py-2 font-medium text-metadato">Compañía</th>
                    <th className="px-4 py-2 font-medium text-metadato">Horas</th>
                    <th className="px-4 py-2 text-right font-medium text-metadato">
                      Entregadas
                    </th>
                    <th className="px-4 py-2 font-medium text-metadato">Caja</th>
                    <th className="px-4 py-2 text-right font-medium text-metadato">
                      Desembolsada
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-filete">
                  {compromisos.map((c) => (
                    <tr key={c.slug} className="fila-enlace">
                      <td className="px-4 py-3">
                        <Link
                          href={`/cartera/${c.slug}/aportacion`}
                          className="enlace enlace-destacado font-medium text-titular"
                        >
                          {c.nombre}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <ProgresoCompromiso pct={c.horasPct} />
                      </td>
                      <td className="cifra px-4 py-3 text-right text-secundario">
                        {numero(c.horasEntregadas, 0)} de {numero(c.horasComprometidas, 0)} h
                      </td>
                      <td className="px-4 py-3">
                        <ProgresoCompromiso pct={c.cajaPct} />
                      </td>
                      <td className="cifra px-4 py-3 text-right text-secundario">
                        {euros(c.cajaDesembolsada)} de {euros(c.cajaComprometida)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-filete px-4 py-2.5 text-xs text-metadato">
              Lo que IWL ha entregado frente a lo que firmó. Si va por detrás,
              se ve aquí antes de que lo pregunte nadie.
            </p>
          </Bloque>
        ) : null}

        <Bloque>
          <TituloBloque accion={<Metadato>Lo que falta a cada una</Metadato>}>
            Siguientes pasos de la cohorte
          </TituloBloque>
          <ul className="divide-y divide-filete">
            {companias.map((c) => (
              /*
               * La misma forma que la lista de la cohorte.
               *
               * Antes el nombre era texto en negrita con un subrayado fino
               * entre más texto, y no se leía como una entrada a ningún
               * sitio. Con el chip delante y la flecha al final, la fila
               * entera se anuncia como lo que es.
               */
              <li key={c.compania.id} className="fila-enlace px-5 py-4">
                <div className="flex items-center gap-3">
<ChipCompania
                    nombre={c.compania.name}
                    logo={logos.get(c.compania.logo_path ?? "")}
                  />

                  <Link
                    href={`/cartera/${c.compania.slug}`}
                    className="estirado enlace enlace-destacado min-w-0 flex-1 truncate font-medium text-titular"
                  >
                    {c.compania.name}
                  </Link>

                  {/*
                    Invertible, con la regla del 23 nov: los hitos marcados que
                    lleva validados. Con todos, está lista para graduar.
                  */}
                  <span
                    className={cn(
                      "pastilla shrink-0 tabular-nums",
                      c.estadoInvertible.marcados > 0 && c.estadoInvertible.validados === c.estadoInvertible.marcados
                        ? "[--tono:var(--color-bien)]"
                        : "[--tono:var(--color-metadato)]",
                    )}
                    title="Hitos que condicionan invertible, validados"
                  >
                    {c.estadoInvertible.marcados > 0 && c.estadoInvertible.validados === c.estadoInvertible.marcados
                      ? "Lista para graduar"
                      : c.estadoInvertible.marcados > 0
                        ? `Invertible: ${c.estadoInvertible.texto}`
                        : c.estadoInvertible.texto}
                  </span>

                  {/* Decorativa: la fila entera ya es el enlace */}
                  <span
                    aria-hidden="true"
                    className="flecha cifra shrink-0 text-acento-texto"
                  >
                    →
                  </span>
                </div>

                {c.invertible.siguientesPasos.length > 0 ? (
                  <ol className="mt-2 flex flex-col gap-1 pl-11">
                    {/* Primero lo que decide invertible (los hitos marcados); después, lo recomendado */}
                    {[...c.invertible.siguientesPasos]
                      .sort((a, b) => Number(b.paraInvertible) - Number(a.paraInvertible))
                      .slice(0, 3)
                      .map((paso, i) => (
                      <li
                        key={paso.texto}
                        className="flex gap-2 text-sm text-secundario"
                      >
                        <span className="cifra shrink-0 text-xs text-acento-texto">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {/* Cada paso a su sección: la fila entera ya lleva a
                            la compañía, y esto lleva a donde se actúa */}
                        <Link
                          href={`/cartera/${c.compania.slug}/${paso.seccion}`}
                          className="enlace relative z-10"
                        >
                          {paso.texto}
                        </Link>
                        {paso.paraInvertible ? null : <span className="shrink-0 text-xs text-metadato">Recomendado</span>}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-2 pl-11 text-sm text-secundario">
                    Cumple la definición de proyecto invertible del programa.
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Bloque>
      </div>

    </main>
  );
}

/** Barra de avance del compromiso, con su cifra siempre escrita al lado */
function ProgresoCompromiso({ pct }: { pct: number | null }) {
  if (pct === null) {
    return <span className="text-xs text-metadato">Sin compromiso fijado</span>;
  }

  return (
    <span className="flex items-center gap-2">
      <span className="h-1.5 w-24 shrink-0 rounded-sm bg-hundido" aria-hidden="true">
        <span
          className="barra-dato block h-full rounded-sm"
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </span>
      <span className="cifra text-xs text-secundario">{porcentaje(pct, 0)}</span>
    </span>
  );
}

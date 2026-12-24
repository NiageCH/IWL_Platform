import Link from "next/link";
import { ChipCompania } from "@/components/chip-compania";
import { Estado } from "@/components/ui/estado";
import { Bloque, Metadato, TituloBloque } from "@/components/ui/primitivas";
import { Recordar } from "@/components/formularios/recordar";
import { ESTADIOS, revisionDe } from "@/lib/estadios";
import type { FilaEntrada } from "@/lib/datos/entrada";

const QUIEN: Record<FilaEntrada["paso"]["quien"], string> = {
  ella: "le toca a ella",
  iwl: "le toca a IWL",
  direccion: "le toca a dirección",
};

/** Una pieza del diagnóstico (idea), con su estado en palabra */
function Pieza({ hecho, texto }: { hecho: boolean; texto: string }) {
  return <Estado valor={hecho ? "hecho" : "pendiente"} rotulo={texto} />;
}

/** Lo que cuenta para el comité de selección, en cifras */
function Avance({ f }: { f: FilaEntrada }) {
  return (
    <span className="cifra text-xs text-secundario">
      {revisionDe(f.estadio) === "due_diligence"
        ? `Due diligence: ${f.hechos} de ${f.total} obligatorios validados`
        : `Diagnóstico: ${f.hechos} de ${f.total} revisados`}
    </span>
  );
}

/**
 * Las preseleccionadas, en el Embudo (REVISION, 23 dic): las que ya tienen
 * compañía —el comité de preselección dijo que sí— y todavía no han
 * firmado. No son compañías de la cohorte: no están en la Cartera ni
 * cuentan en ninguna media, así que aquí es donde se ven. Antes era el
 * bloque «En entrada» de la Cartera.
 *
 * Cada fila dice su estadio y su paso, y a quién le toca. Con due
 * diligence, su avance, «Recordar» y «Validar»; en idea, el diagnóstico.
 */
export function Preseleccionadas({ filas, direccion }: { filas: FilaEntrada[]; direccion: string }) {
  if (!filas.length) return null;

  return (
    <Bloque id="preseleccionadas" className="mb-8 scroll-mt-48">
      <TituloBloque accion={<Metadato>{filas.length} sin Acuerdo todavía</Metadato>}>Preseleccionadas</TituloBloque>
      <ul className="divide-y divide-filete">
        {filas.map((f) => (
          <li key={f.id} className="flex flex-col gap-2 px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <ChipCompania nombre={f.nombre} logo={f.logo} tamano="sm" />
              <Link href={`/cartera/${f.slug}`} className="enlace min-w-0 text-sm font-medium text-titular">
                {f.nombre}
              </Link>
              {f.estadio ? <span className="pastilla">{ESTADIOS[f.estadio]}</span> : <span className="pastilla">Sin estadio</span>}
              {f.tope ? (
                <Estado valor={f.tope} rotulo={`${f.dias} días sin Acuerdo`} />
              ) : (
                <span className="cifra text-xs text-metadato">
                  {f.dias === 1 ? "1 día" : `${f.dias} días`} preseleccionada
                </span>
              )}
            </div>

            <p className="text-sm text-cuerpo">
              {f.paso.texto}
              <span className="text-metadato"> · {QUIEN[f.paso.quien]}</span>
            </p>

            {revisionDe(f.estadio) === "due_diligence" ? (
              <div className="flex flex-wrap items-center gap-3">
                <Avance f={f} />
                <Link href={`/cartera/${f.slug}/diligencia`} className="accion text-xs">
                  Validar
                </Link>
                {f.fundadora && f.hechos < f.total ? (
                  <Recordar
                    personaId={f.fundadora.id}
                    paso="due_diligence"
                    nombre={f.fundadora.nombre}
                    correo={f.fundadora.correo}
                    direccion={direccion}
                  />
                ) : null}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <Avance f={f} />
                <Pieza hecho={f.diagnostico.reunion} texto="Reunión" />
                <Pieza hecho={f.diagnostico.ficha} texto="Ficha" />
                <Pieza hecho={f.diagnostico.situacion} texto="Situación" />
              </div>
            )}
          </li>
        ))}
      </ul>
    </Bloque>
  );
}

/**
 * «Preseleccionadas que mentorizas», en la Cartera de la mentora (REVISION,
 * 24 dic, punto 1). La mentora no ve el Embudo, y sin esto se quedaba sin
 * camino a la compañía que mentoriza. No cuenta en nada: va encima de la
 * cartera, aparte, sin cifras de cohorte.
 *
 * Sin el paso del comité: las actas son de IWL, y lo que le toca a ella es
 * la lista y la hoja de ruta, que están en la ficha.
 */
export function PreseleccionadasQueMentorizas({ filas }: { filas: FilaEntrada[] }) {
  if (!filas.length) return null;

  return (
    <Bloque id="preseleccionadas" className="mb-8 scroll-mt-48">
      <TituloBloque accion={<Metadato>No cuentan en la cartera</Metadato>}>Preseleccionadas que mentorizas</TituloBloque>
      <ul className="divide-y divide-filete">
        {filas.map((f) => (
          <li key={f.id} className="flex flex-col gap-2 px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <ChipCompania nombre={f.nombre} logo={f.logo} tamano="sm" />
              <Link href={`/cartera/${f.slug}`} className="enlace min-w-0 text-sm font-medium text-titular">
                {f.nombre}
              </Link>
              {f.estadio ? <span className="pastilla">{ESTADIOS[f.estadio]}</span> : <span className="pastilla">Sin estadio</span>}
            </div>
            <Avance f={f} />
          </li>
        ))}
      </ul>
    </Bloque>
  );
}

import Link from "next/link";
import { cn, fecha } from "@/lib/utils";
import { AbrirNda } from "@/components/formularios/abrir-nda";
import { DistintivoDemo } from "@/components/ui/distintivo-demo";
import type { Filtro } from "@/lib/candidatura-nueva";
import { EstadoFiltro } from "@/components/vistas/filtro";

/**
 * El recorrido del embudo, como un embudo.
 *
 * Era una rejilla de ocho celdas, cada una con su pastilla, su cifra y dos
 * líneas de descripción. Ocupaba media pantalla, repetía las cuatro cifras
 * de arriba y no se leía como un recorrido: se leía como una tabla.
 *
 * Aquí cada paso es una barra cuyo ancho es su cuenta, así que el
 * estrechamiento se ve solo —que es toda la gracia de un embudo— y dónde se
 * acumula el trabajo salta a la vista sin contar nada.
 *
 * El ancho no es la única señal: cada barra lleva su cifra escrita y su
 * nombre al lado.
 */
export function EmbudoVisual({
  pasos,
}: {
  pasos: Array<{ codigo: string; nombre: string; cuenta: number }>;
}) {
  const maximo = Math.max(1, ...pasos.map((p) => p.cuenta));

  return (
    <ol className="flex flex-col gap-1 px-4 py-4">
      {pasos.map((p) => {
        const vacio = p.cuenta === 0;

        return (
          <li key={p.codigo} className="flex items-center gap-3">
            <span
              className={cn(
                "w-36 shrink-0 text-right text-xs",
                vacio ? "text-metadato" : "text-titular",
              )}
            >
              {p.nombre}
            </span>

            <span className="relative h-6 min-w-0 flex-1">
              <span
                className={cn(
                  "absolute inset-y-0 left-0 rounded-sm",
                  vacio ? "bg-filete" : "bg-dato",
                )}
                style={{
                  width: vacio ? "2px" : `${(p.cuenta / maximo) * 100}%`,
                }}
              />
            </span>

            <span
              className={cn(
                "cifra w-6 shrink-0 text-sm",
                vacio ? "text-metadato" : "text-titular",
              )}
            >
              {p.cuenta}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Una candidatura en la lista, en una línea en vez de cuatro.
 *
 * Antes cada una ocupaba nombre, sector con contacto, descripción y
 * pastilla —cuatro líneas— y con ocho candidaturas la lista no cabía en
 * pantalla. Lo que se viene a hacer aquí es encontrar una y entrar, así que
 * se queda el nombre, por dónde va y de quién es.
 */
export function FilaCandidatura({
  id,
  nombre,
  sector,
  paso,
  tono,
  demo = false,
  filtro = null,
  nda = null,
  children,
}: {
  id: string;
  nombre: string;
  sector: string | null;
  paso: string;
  tono: string;
  /** De demostración: se ve, pero no cuenta */
  demo?: boolean;
  /** Si el filtro no la ha dejado pasar todavía, en qué quedó (REVISION, 22 nov) */
  filtro?: Filtro | null;
  /**
   * Cuándo aceptó el NDA, y si hay PDF. Es un dato de la fila, no un paso
   * del recorrido: todas lo tienen (REVISION, 23 dic).
   */
  nda?: { aceptado: string; pdf: boolean } | null;
  /** El chip con las iniciales o el logo */
  children: React.ReactNode;
}) {
  return (
    <li className="fila-enlace flex items-center gap-3 px-4 py-2.5">
      {children}
      <Link
        href={`/embudo/${id}`}
        className="estirado enlace min-w-0 flex-1 truncate text-sm font-medium text-titular"
      >
        {nombre}
      </Link>
      {demo ? <DistintivoDemo compacto que="candidatura" /> : null}
      <span className="hidden shrink-0 truncate text-xs text-metadato sm:block sm:max-w-[10rem]">
        {sector ?? "Sin sector"}
      </span>
      {nda ? (
        <span className="hidden shrink-0 items-center gap-2 text-xs text-metadato lg:flex">
          NDA aceptado el {fecha(nda.aceptado)}
          {/* Por encima del enlace estirado, que cubre la fila entera */}
          {nda.pdf ? <AbrirNda candidaturaId={id} rotulo="PDF" className="relative z-[2]" /> : null}
        </span>
      ) : null}
      {filtro ? <EstadoFiltro filtro={filtro} /> : (
        /*
         * Puede encogerse y cortarse: un nombre largo —«NDA enviado (proceso
         * anterior)»— empujaba la flecha fuera de la pantalla en móvil. El
         * nombre entero va en el título.
         */
        <span className={cn("pastilla min-w-0 max-w-[45%] shrink", tono)} title={paso}>
          <span className="truncate">{paso}</span>
        </span>
      )}
      <span aria-hidden="true" className="flecha cifra shrink-0 text-acento-texto">
        →
      </span>
    </li>
  );
}

"use client";

import { useState } from "react";
import { BLOQUES, MARCADORES, completarNda, erroresPlantilla } from "@/lib/nda-texto";
import { MARCAS, faltanMarcas } from "@/lib/nda-formato";
import { TextoNda } from "@/components/vistas/texto-nda";
import {
  guardarLugarNda,
  guardarPlantillaNda,
  regenerarPdfNda,
} from "@/lib/acciones/nda";
import { AreaTexto, Boton, Campo, Formulario, Texto } from "@/components/ui/formulario";

export function RegenerarPdfNda({ candidaturaId }: { candidaturaId: string }) {
  return (
    <Formulario accion={regenerarPdfNda}>
      {() => (
        <>
          <input type="hidden" name="candidatura_id" value={candidaturaId} />
          <button type="submit" className="accion text-xs">
            Generar el PDF otra vez
          </button>
        </>
      )}
    </Formulario>
  );
}

/**
 * La plantilla del NDA. Guardar crea una versión nueva; la anterior queda
 * como estaba, y las firmas hechas siguen apuntando a la suya.
 */
/**
 * Cómo saldrá lo que se está pegando, antes de guardarlo: con su formato y
 * con lo que impediría guardarlo. Los marcadores se quedan a la vista, sin
 * rellenar; los bloques condicionales, según se mire como persona física o
 * como sociedad.
 */
export function VistaPreviaPlantilla({ texto }: { texto: string }) {
  const [sociedad, setSociedad] = useState(false);
  if (!texto.trim()) return null;
  const problemas = [faltanMarcas(texto), ...erroresPlantilla(texto)].filter((p): p is string => !!p);
  const completado = completarNda(texto, { startup: "", contraparte_nombre: "", lugar: "", es_sociedad: sociedad });
  return (
    <section aria-label="Vista previa de la plantilla" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-titular">Vista previa, antes de guardar</h3>
        <div className="flex gap-2 text-xs" role="group" aria-label="Ver como">
          {(
            [
              [false, "Persona física"],
              [true, "Sociedad"],
            ] as const
          ).map(([valor, rotulo]) => (
            <button
              key={rotulo}
              type="button"
              aria-pressed={sociedad === valor}
              onClick={() => setSociedad(valor)}
              className={`pestana ${sociedad === valor ? "pestana-activa" : ""}`}
            >
              {rotulo}
            </button>
          ))}
        </div>
      </div>
      <VistaPrevia problemas={problemas} texto={completado} />
    </section>
  );
}

/** Lo que impide guardarla y cómo sale. La comparten el NDA y el Acuerdo de mentor */
export function VistaPrevia({ problemas, texto }: { problemas: string[]; texto: string }) {
  return (
    <>
      {problemas.length ? (
        <ul className="flex flex-col gap-1 text-sm text-mal" role="status">
          {problemas.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      ) : null}
      <div className="max-h-[32rem] overflow-y-auto rounded-lg border border-filete bg-hundido py-5 pr-5 pl-2">
        <TextoNda texto={texto} />
      </div>
    </>
  );
}

export function PlantillaNda({ vigente }: { vigente: string }) {
  const [texto, setTexto] = useState(vigente);
  return (
    <Formulario accion={guardarPlantillaNda} className="px-4 py-4">
      {(r) => (
        <>
          <Campo
            etiqueta="Texto del NDA"
            ayuda="Pega el .md abierto como texto, con sus marcas. Guardarlo crea una versión nueva: las firmas hechas no cambian."
            error={r.ok ? undefined : r.campos?.texto}
          >
            <AreaTexto name="texto" rows={14} defaultValue={vigente} onChange={(e) => setTexto(e.currentTarget.value)} />
          </Campo>
          <VistaPreviaPlantilla texto={texto} />
          <div>
            <Boton>Guardar como versión nueva</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/** El lugar de firma del NDA: lo que pone `{{lugar}}` */
export function LugarNda({ lugar }: { lugar: string }) {
  return (
    <Formulario accion={guardarLugarNda} className="gap-3 px-4 py-4">
      {(r) => (
        <>
          <Campo etiqueta="Lugar de firma" ayuda="Lo que pone el marcador {{lugar}}" error={r.ok ? undefined : r.campos?.lugar}>
            <Texto name="lugar" defaultValue={lugar} className="max-w-xs" />
          </Campo>
          <div>
            <Boton variante="secundario">Guardar el lugar</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/** Los marcadores que valen, con qué pone cada uno: lista cerrada */
export function MarcadoresNda({
  marcadores = MARCADORES,
  bloques = BLOQUES,
}: {
  marcadores?: Record<string, string>;
  bloques?: Record<string, string>;
}) {
  return (
    <details className="text-sm">
      <summary className="accion cursor-pointer text-xs text-secundario">Marcadores y marcas de formato</summary>
      <div className="mt-3 flex flex-col gap-3">
        <p className="text-xs text-metadato">
          Se escriben entre llaves dobles. Uno que no esté en esta lista no deja guardar la plantilla, y un
          hueco entre corchetes no deja enviarla.
        </p>
        <dl className="grid gap-x-4 gap-y-1 text-xs sm:grid-cols-[auto_1fr]">
          {Object.entries(marcadores).map(([m, que]) => (
            <div key={m} className="contents">
              <dt className="cifra text-titular">{`{{${m}}}`}</dt>
              <dd className="text-secundario">{que}</dd>
            </div>
          ))}
          {Object.entries(bloques).map(([b, que]) => (
            <div key={b} className="contents">
              <dt className="cifra text-titular">{`{{#${b}}}…{{/${b}}}`}</dt>
              <dd className="text-secundario">{que}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-metadato">
          Y el formato, con estas marcas. Una mal puesta —un «:::» sin cerrar, dos títulos— no deja guardar
          la plantilla, y se dice cuál. Ninguna usa corchetes: un corchete sigue siendo un hueco.
        </p>
        <dl className="grid gap-x-4 gap-y-1 text-xs sm:grid-cols-[auto_1fr]">
          {MARCAS.map(({ marca, que }) => (
            <div key={marca} className="contents">
              <dt className="cifra whitespace-nowrap text-titular">{marca}</dt>
              <dd className="text-secundario">{que}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  );
}

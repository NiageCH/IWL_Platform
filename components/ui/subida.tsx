"use client";

import { useCallback, useState } from "react";
import { prepararSubida, type DestinoSubida, type SubidaPreparada } from "@/lib/acciones/subidas";
import type { Resultado } from "@/lib/acciones/resultado";
import { comprobarFichero, peso, type ClaseSubida } from "@/lib/subidas";

/**
 * Subir ficheros sin pasar por el servidor de la aplicación.
 *
 * Envuelve la acción de un formulario: antes de llamarla, cada fichero del
 * campo se comprueba aquí (tamaño y tipo, para no gastar la subida), se
 * pide su dirección firmada, se sube a Storage con barra de progreso y se
 * sustituye en el formulario por su ruta y su nombre original. La acción
 * recibe solo texto y registra lo subido (`leerSubida`).
 *
 * Ver `lib/subidas.ts` para el porqué.
 */

export interface CampoSubida {
  /** El `name` del `<input type="file">` */
  campo: string;
  clase: Exclude<ClaseSubida, "foto">;
  /** Adónde va, con lo que haya en el formulario */
  destino?: (formData: FormData) => DestinoSubida;
  /**
   * Quien sube sin sesión pide la dirección de otra forma: la prueba del
   * estadio se autoriza con el testigo de su enlace (REVISION, 22 nov).
   */
  preparar?: (fichero: { nombre: string; tamano: number; tipo: string }) => Promise<SubidaPreparada>;
}

export interface Progreso {
  nombre: string;
  /** De 0 a 100 */
  porcentaje: number;
}

function subirCon(url: string, fichero: File, alAvanzar: (p: number) => void): Promise<void> {
  return new Promise((resolver, rechazar) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.setRequestHeader("content-type", fichero.type || "application/octet-stream");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) alAvanzar(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolver()
        : rechazar(new Error(xhr.status === 413 ? "pesa más de lo que admite el almacenamiento" : `respuesta ${xhr.status}`));
    xhr.onerror = () => rechazar(new Error("se ha cortado la conexión"));
    xhr.send(fichero);
  });
}

export function useSubidas() {
  const [progreso, setProgreso] = useState<Progreso | null>(null);

  const conSubidas = useCallback(
    (accion: (formData: FormData) => Promise<Resultado>, campos: CampoSubida[]) =>
      async (formData: FormData): Promise<Resultado> => {
        // Primero se comprueba todo: no se sube nada si algo no vale
        const pendientes: Array<{ c: CampoSubida; ficheros: File[] }> = [];
        for (const c of campos) {
          const ficheros = formData
            .getAll(c.campo)
            .filter((f): f is File => f instanceof File && f.size > 0);
          for (const f of ficheros) {
            const problema = comprobarFichero(c.clase, { nombre: f.name, tamano: f.size, tipo: f.type });
            if (problema) return { ok: false, error: problema, campos: { [c.campo]: problema } };
          }
          pendientes.push({ c, ficheros });
        }

        try {
          for (const { c, ficheros } of pendientes) {
            formData.delete(c.campo);
            formData.delete(`${c.campo}_nombre`);
            for (const f of ficheros) {
              const anunciado = { nombre: f.name, tamano: f.size, tipo: f.type };
              const preparada = c.preparar
                ? await c.preparar(anunciado)
                : c.destino
                  ? await prepararSubida(c.destino(formData), anunciado)
                  : ({ ok: false, error: "No sabemos adónde va ese fichero." } as const);
              if (!preparada.ok) return { ok: false, error: preparada.error, campos: { [c.campo]: preparada.error } };

              setProgreso({ nombre: f.name, porcentaje: 0 });
              try {
                await subirCon(preparada.url, f, (p) => setProgreso({ nombre: f.name, porcentaje: p }));
              } catch (e) {
                const motivo = e instanceof Error ? e.message : "fallo desconocido";
                return {
                  ok: false,
                  error: `No se ha podido subir ${f.name}: ${motivo}. Vuelve a intentarlo.`,
                  campos: { [c.campo]: "No se ha subido." },
                };
              }
              formData.append(c.campo, preparada.ruta);
              formData.append(`${c.campo}_nombre`, f.name);
            }
          }
        } finally {
          setProgreso(null);
        }

        return accion(formData);
      },
    [],
  );

  return { progreso, conSubidas };
}

/**
 * Elegir un archivo, en castellano (REVISION, 23 nov). El control del
 * navegador dice «Choose File / No file chosen» en el idioma del sistema,
 * no en el de la plataforma, y no se puede traducir: se esconde y se
 * dibuja un botón con su etiqueta. El `<input>` sigue ahí, con su nombre,
 * así que el formulario lo envía igual.
 */
export function SelectorArchivo({
  name,
  required,
  accept,
  texto = "Elegir archivo",
  sinNombre = false,
  onElegir,
}: {
  name: string;
  required?: boolean;
  accept?: string;
  texto?: string;
  /** Cuando ya se ve el archivo que hay al lado: «Ningún archivo elegido» lo contradiría */
  sinNombre?: boolean;
  /** Para quien quiere hacer algo en cuanto se elige, como guardar */
  onElegir?: (fichero: File | null, input: HTMLInputElement) => void;
}) {
  const [nombre, setNombre] = useState<string | null>(null);
  return (
    <label className="flex flex-wrap items-center gap-3 text-sm">
      <input
        type="file"
        name={name}
        required={required}
        accept={accept}
        className="peer sr-only"
        onChange={(e) => {
          const f = e.currentTarget.files?.[0] ?? null;
          setNombre(f?.name ?? null);
          onElegir?.(f, e.currentTarget);
        }}
      />
      <span className="accion cursor-pointer text-xs peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-acento-solido">{texto}</span>
      {sinNombre && !nombre ? null : (
        <span className="truncate text-secundario">{nombre ?? "Ningún archivo elegido"}</span>
      )}
    </label>
  );
}

/**
 * Elegir archivos y verlos en una lista, cada uno con su «Quitar».
 *
 * Los guarda quien lo usa, en su estado, y no el `<input>`: el navegador
 * vacía ese control cuando el envío falla y no deja reponerlo, y con varios
 * archivos eso es volver a buscarlos todos. Quien envía los añade al
 * formulario con el nombre del campo.
 */
export function ListaArchivos({
  name,
  etiqueta,
  ayuda,
  obligatorio,
  clase,
  maximo = 1,
  ficheros,
  alCambiar,
  error,
}: {
  name: string;
  etiqueta: string;
  ayuda?: string;
  obligatorio?: boolean;
  clase: ClaseSubida;
  /** Cuántos caben. Con uno, elegir otro lo cambia */
  maximo?: number;
  ficheros: File[];
  alCambiar: (ficheros: File[]) => void;
  error?: string;
}) {
  const [problema, setProblema] = useState<string | null>(null);
  const mal = problema ?? error;
  const id = `archivos-${name}`;

  const elegir = (nuevos: File[]) => {
    if (!nuevos.length) return;
    for (const f of nuevos) {
      const p = comprobarFichero(clase, { nombre: f.name, tamano: f.size, tipo: f.type });
      if (p) return setProblema(p);
    }
    // El mismo archivo dos veces es un despiste, no dos documentos
    const deVerdad = nuevos.filter((f) => !ficheros.some((x) => x.name === f.name && x.size === f.size));
    const lista = maximo === 1 ? nuevos.slice(0, 1) : [...ficheros, ...deVerdad];
    if (lista.length > maximo) return setProblema(`Como mucho, ${maximo}: ya hay ${ficheros.length} y has elegido ${deVerdad.length} más.`);
    setProblema(null);
    alCambiar(lista);
  };

  return (
    <div role="group" aria-labelledby={id} className="flex min-w-0 flex-col gap-1.5">
      <p id={id} className="text-sm font-medium text-titular">
        {etiqueta}
        {obligatorio ? (
          <>
            <span aria-hidden="true" className="ml-1 text-acento-texto">
              *
            </span>
            <span className="sr-only"> (obligatorio)</span>
          </>
        ) : null}
      </p>
      {ayuda ? <p className="text-xs text-secundario">{ayuda}</p> : null}
      {ficheros.length ? (
        <ul className="flex flex-col divide-y divide-filete rounded-lg border border-filete">
          {ficheros.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <span className="min-w-0 text-titular [overflow-wrap:anywhere]">
                {f.name} <span className="cifra whitespace-nowrap text-xs text-metadato">{peso(f.size)}</span>
              </span>
              <button
                type="button"
                className="accion shrink-0 text-xs"
                aria-label={`Quitar ${f.name}`}
                onClick={() => {
                  setProblema(null);
                  alCambiar(ficheros.filter((_, j) => j !== i));
                }}
              >
                Quitar
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {maximo > 1 && ficheros.length >= maximo ? null : (
        <label className="w-fit">
          <input
            type="file"
            name={name}
            multiple={maximo > 1}
            className="peer sr-only"
            onChange={(e) => {
              elegir([...(e.currentTarget.files ?? [])]);
              // El mismo archivo otra vez tiene que volver a disparar
              e.currentTarget.value = "";
            }}
          />
          <span className="accion inline-block cursor-pointer text-xs peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-acento-solido">
            {ficheros.length ? (maximo > 1 ? "Añadir otro archivo" : "Cambiar el archivo") : "Elegir archivo"}
            <span className="sr-only">: {etiqueta}</span>
          </span>
        </label>
      )}
      {mal ? (
        <p className="text-xs text-mal" role="alert">
          {mal}
        </p>
      ) : null}
    </div>
  );
}

/** La barra de la subida en curso. No ocupa sitio si no hay ninguna */
export function BarraSubida({ progreso }: { progreso: Progreso | null }) {
  if (!progreso) return null;
  return (
    <div className="flex flex-col gap-1" aria-live="polite">
      <div className="flex justify-between gap-3 text-xs text-secundario">
        <span className="truncate">Subiendo {progreso.nombre}</span>
        <span className="cifra">{progreso.porcentaje}&nbsp;%</span>
      </div>
      <div
        role="progressbar"
        aria-label={`Subiendo ${progreso.nombre}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progreso.porcentaje}
        className="h-1.5 overflow-hidden rounded-full bg-elevado"
      >
        <div className="h-full rounded-full bg-dato transition-[width]" style={{ width: `${progreso.porcentaje}%` }} />
      </div>
    </div>
  );
}

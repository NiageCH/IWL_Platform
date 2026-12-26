"use client";

import { useState, type ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  abrirDocumentoCandidata,
  abrirEnlaceCandidata,
  pedirDocumento,
} from "@/lib/acciones/candidaturas";
import {
  AreaTexto,
  Boton,
  Campo,
  Desplegable,
  Formulario,
  Texto,
} from "@/components/ui/formulario";

/**
 * El botón que abre un documento de una candidatura.
 *
 * La dirección se firma al pulsar y dura cinco minutos. No se pinta un
 * enlace firmado en la página porque entonces estaría en el HTML de todas
 * las fichas abiertas, y una dirección a documentación de due diligence que
 * vive en una pestaña olvidada es una dirección que acaba reenviada. Al
 * abrirlo, la base apunta quién lo abrió (REVISION, 23 dic).
 *
 * La pestaña se abre **antes** de pedir la dirección, en el mismo clic, y
 * después se lleva a ella. Abrirla después de esperar a la acción ya no
 * cuenta como gesto de quien pulsa, y Safari la bloquea sin decir nada.
 */
export function BotonAbrir({
  documentoId,
  enlaceId,
  children,
  className,
}: ({ documentoId: string; enlaceId?: never } | { enlaceId: string; documentoId?: never }) & {
  children: ReactNode;
  className?: string;
}) {
  const [abriendo, setAbriendo] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);

  return (
    <>
      <button
        type="button"
        disabled={abriendo}
        onClick={async () => {
          setAbriendo(true);
          setFallo(null);
          const pestana = window.open("", "_blank");
          const datos = new FormData();
          // Un enlace a una demo se abre igual, y también queda apuntado (REVISION, 26 dic)
          datos.set(enlaceId ? "enlace_id" : "documento_id", (enlaceId ?? documentoId)!);
          const r = enlaceId ? await abrirEnlaceCandidata(datos) : await abrirDocumentoCandidata(datos);
          setAbriendo(false);
          if (r.ok && r.url) {
            if (pestana) {
              // Que el documento no pueda tocar esta página desde su pestaña
              pestana.opener = null;
              pestana.location.href = r.url;
            } else {
              window.location.href = r.url;
            }
          } else {
            pestana?.close();
            setFallo(r.ok ? "No se ha podido abrir." : r.error);
          }
        }}
        className={cn("accion inline-flex items-center gap-1.5 text-xs text-acento-texto disabled:opacity-50", className)}
      >
        <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
        {abriendo ? "Abriendo" : children}
      </button>
      {fallo ? <span role="alert" className="block text-xs text-mal">{fallo}</span> : null}
    </>
  );
}

/** Un documento entregado, con su fecha y su tamaño */
export function AbrirDocumento({
  documento,
}: {
  documento: {
    id: string;
    nombre: string;
    bytes: number | null;
    created_at: string;
  };
}) {
  const kb = documento.bytes ? Math.round(documento.bytes / 1024) : null;

  return (
    <div className="mt-1">
      <BotonAbrir documentoId={documento.id}>{documento.nombre}</BotonAbrir>
      <span className="ml-2 text-xs text-metadato">
        {documento.created_at.slice(0, 10)}
        {kb !== null ? ` · ${kb} KB` : ""}
      </span>
    </div>
  );
}

/** Pedirle algo que no está en la plantilla */
export function PedirDocumento({ candidaturaId }: { candidaturaId: string }) {
  return (
    <Desplegable titulo="Pedirle algo más">
      <Formulario accion={pedirDocumento}>
        {(r) => (
          <>
            <input type="hidden" name="candidatura_id" value={candidaturaId} />
            <Campo
              etiqueta="Qué le pides"
              error={r.ok ? undefined : r.campos?.titulo}
            >
              <Texto name="titulo" placeholder="Contrato con el proveedor X" required />
            </Campo>
            <Campo etiqueta="Por qué, o qué tiene que incluir">
              <AreaTexto name="detalle" rows={2} />
            </Campo>
            <Boton>Pedirlo</Boton>
          </>
        )}
      </Formulario>
    </Desplegable>
  );
}

/**
 * Un documento que la compañía entregó siendo candidatura.
 *
 * Se abre igual que los del expediente: dirección firmada al pulsar. Lo que
 * cambia es dónde se enseña —en el punto del checklist de la compañía al
 * que responde— y para qué: para que nadie vuelva a pedirlo.
 */
export function DocumentoDeSeleccion({
  documento,
}: {
  documento: {
    id: string | null;
    nombre: string | null;
    storage_path: string | null;
    created_at: string | null;
  };
}) {
  return (
    <span className="mt-1 flex flex-wrap items-baseline gap-2">
      <span className="pastilla [--tono:var(--color-menta)]">
        Entregado en la selección
      </span>
      {documento.id ? (
        <BotonAbrir documentoId={documento.id}>{documento.nombre ?? "Documento"}</BotonAbrir>
      ) : (
        <span className="text-xs text-titular">{documento.nombre ?? "Documento"}</span>
      )}
      {documento.created_at ? (
        <span className="text-xs text-metadato">
          {documento.created_at.slice(0, 10)}
        </span>
      ) : null}
    </span>
  );
}

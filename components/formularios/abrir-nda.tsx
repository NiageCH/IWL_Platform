"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { abrirNda } from "@/lib/acciones/nda";
import { cn } from "@/lib/utils";

/**
 * Abrir el NDA firmado. Un enlace firmado de cinco minutos: quién puede
 * abrirlo lo dice el almacenamiento, no este botón.
 *
 * La pestaña se abre en el mismo clic y después se lleva a la dirección:
 * abierta tras esperar a la acción, Safari la bloquea sin avisar.
 */
export function AbrirNda({
  candidaturaId,
  rotulo = "Abrir el NDA firmado",
  className,
}: {
  candidaturaId: string;
  /** En la fila del Embudo basta con «PDF» */
  rotulo?: string;
  className?: string;
}) {
  const [fallo, setFallo] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  return (
    <span className={cn("inline-flex flex-wrap items-center gap-2", className)}>
      <button
        type="button"
        disabled={cargando}
        onClick={async () => {
          setCargando(true);
          setFallo(null);
          const pestana = window.open("", "_blank");
          const datos = new FormData();
          datos.set("candidatura_id", candidaturaId);
          const r = await abrirNda(datos);
          setCargando(false);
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
        className="accion inline-flex items-center gap-1.5 text-xs font-medium text-titular"
      >
        <FileText aria-hidden="true" className="size-3.5 text-acento-texto" />
        {cargando ? "Abriendo…" : rotulo}
      </button>
      {fallo ? <span role="alert" className="text-xs text-mal">{fallo}</span> : null}
    </span>
  );
}

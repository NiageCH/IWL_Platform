"use client";

import { useState } from "react";
import { AreaTexto, Campo } from "@/components/ui/formulario";
import { escribirCorreo } from "@/lib/correo/plantillas";

/**
 * El mensaje de un descarte, con el correo tal como le va a llegar debajo.
 *
 * Sale solo al confirmar, o al cerrarse el acta (REVISION, 24 dic): esta es
 * la última vez que alguien lo lee. La vista previa la escribe la misma
 * plantilla que lo envía, así que no puede decir otra cosa.
 */
export function CampoMensajeDescarte({
  inicial,
  startup,
  ayuda,
  error,
}: {
  inicial: string;
  startup: string;
  ayuda: string;
  error?: string;
}) {
  const [mensaje, setMensaje] = useState(inicial);
  const correo = escribirCorreo("descarte", { startup, mensaje });
  return (
    <>
      <Campo etiqueta="El mensaje para ella" obligatorio ayuda={ayuda} error={error}>
        <AreaTexto name="mensaje" rows={9} required value={mensaje} onChange={(e) => setMensaje(e.currentTarget.value)} />
      </Campo>
      <section aria-label="Vista previa del correo" className="rounded-lg border border-filete bg-hundido px-4 py-3">
        <p className="text-xs text-metadato">Así le llega el correo</p>
        <p className="mt-1 text-sm font-medium text-titular">{correo.asunto}</p>
        <p className="mt-2 whitespace-pre-wrap text-sm text-cuerpo [overflow-wrap:anywhere]">{correo.texto}</p>
      </section>
    </>
  );
}

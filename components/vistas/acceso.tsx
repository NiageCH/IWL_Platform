import { EnlaceAcceso } from "@/components/formularios/candidatura";
import { ReintentarCorreo } from "@/components/formularios/correo";
import { Estado } from "@/components/ui/estado";
import { VerCorreo } from "@/components/vistas/correos";
import { SIN_CORREO, fraseCuenta, fraseEnvio, rotuloEnvio } from "@/lib/acceso";
import type { AccesoLeido } from "@/lib/datos/acceso-candidata";

/**
 * Cómo está su acceso, siempre a la vista (REVISION, 28 dic): el último
 * correo, en qué quedó y qué se puede hacer, y si ya entró. Se lee de la
 * base, así que sigue ahí al recargar y lo ve igual quien no pulsó.
 */
export function LineaAcceso({ acceso, esDireccion }: { acceso: AccesoLeido; esDireccion: boolean }) {
  const { correo, cuenta } = acceso;
  if (!correo && !cuenta) return null;
  const yaEntro = Boolean(cuenta?.contrasenaCambiada);
  const envio = correo
    ? { estado: correo.estado, cuando: correo.enviado_at ?? correo.created_at, correo: correo.destinatario, error: correo.error }
    : null;

  return (
    <div data-acceso={correo?.estado ?? "sin_correo"} className="flex flex-col gap-2 rounded-lg border border-filete bg-elevado px-4 py-3 text-sm">
      {envio ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="min-w-0 text-titular [overflow-wrap:anywhere]">{fraseEnvio(envio)}</span>
          <Estado
            valor={
              envio.estado === "enviado" ? "hecho" : envio.estado === "sin_enviar" ? "atencion" : envio.estado === "retenido" ? "no_aplica" : "curso"
            }
            rotulo={envio.estado === "sin_enviar" ? "No ha salido" : rotuloEnvio(envio)}
          />
        </div>
      ) : !yaEntro ? (
        <p className="es-atencion texto-estado">{SIN_CORREO}.</p>
      ) : null}
      {envio?.estado === "sin_enviar" ? (
        <p className="text-xs text-cuerpo [overflow-wrap:anywhere]">{rotuloEnvio(envio)}</p>
      ) : null}
      <p className="text-xs text-secundario">{fraseCuenta(cuenta)}</p>
      {correo && !yaEntro && correo.estado === "sin_enviar" ? <ReintentarCorreo id={correo.id} /> : null}
      {correo?.estado === "retenido" ? (
        <>
          <VerCorreo c={correo} />
          {!yaEntro && esDireccion && acceso.candidaturaId ? <EnlaceAcceso id={acceso.candidaturaId} /> : null}
        </>
      ) : null}
    </div>
  );
}

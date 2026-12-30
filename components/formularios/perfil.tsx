"use client";

import { cambiarMiContrasena, estrenarContrasena, guardarMisDatos, guardarResumenAvisos } from "@/lib/acciones/admin";
import { guardarMiSala } from "@/lib/acciones/reuniones";
import { useId, useState } from "react";
import { Boton, Campo, Formulario, Texto } from "@/components/ui/formulario";
import { CampoContrasena } from "@/components/ui/campo-contrasena";

/**
 * Cambiar la propia contraseña.
 *
 * Se pide dos veces porque no se ve al escribirla y un error de tecleo aquí
 * deja a alguien fuera hasta que la dirección se la vuelva a poner.
 *
 * `primera` es la de la primera entrada: al guardar se entra en la
 * plataforma. Con navegación completa, para que el proxy vuelva a mirar la
 * marca con la contraseña ya cambiada.
 */
export function CambiarContrasena({ primera = false }: { primera?: boolean }) {
  // Un solo ojo para las dos: se comprueba que coinciden mirándolas juntas
  const [visibles, setVisibles] = useState(false);
  const id = useId();
  return (
    <Formulario
      accion={primera ? estrenarContrasena : cambiarMiContrasena}
      // Navegación completa a propósito: la de cliente no pasa por el proxy
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      onOk={primera ? () => window.location.assign("/") : undefined}
    >
      {(resultado) => (
        <>
          <Campo
            etiqueta="Nueva contraseña"
            ayuda="Al menos 12 caracteres"
            error={!resultado.ok ? resultado.campos?.password : undefined}
            htmlFor={`${id}-nueva`}
          >
            <CampoContrasena
              id={`${id}-nueva`}
              name="password"
              autoComplete="new-password"
              minLength={12}
              required
              visible={visibles}
              alCambiar={setVisibles}
            />
          </Campo>

          <Campo
            etiqueta="Otra vez"
            error={!resultado.ok ? resultado.campos?.repetida : undefined}
            htmlFor={`${id}-repetida`}
          >
            <CampoContrasena
              id={`${id}-repetida`}
              name="repetida"
              autoComplete="new-password"
              required
              visible={visibles}
              alCambiar={setVisibles}
              sinBoton
            />
          </Campo>

          <div>
            <Boton>{primera ? "Guardar y entrar" : "Cambiar contraseña"}</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/**
 * Nombre, apellidos y LinkedIn. El formulario se queda montado: el acuse es su
 * mensaje, y el nombre de arriba cambia con la página.
 */
export function MisDatos({
  nombre,
  apellidos,
  linkedin,
}: {
  nombre: string;
  apellidos: string;
  linkedin: string;
}) {
  return (
    <Formulario accion={guardarMisDatos} className="gap-4">
      {(r) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Nombre" obligatorio error={!r.ok ? r.campos?.full_name : undefined}>
              <Texto name="full_name" defaultValue={nombre} autoComplete="given-name" required />
            </Campo>
            <Campo etiqueta="Apellidos" obligatorio error={!r.ok ? r.campos?.last_name : undefined}>
              <Texto name="last_name" defaultValue={apellidos} autoComplete="family-name" required />
            </Campo>
          </div>
          <Campo
            etiqueta="LinkedIn"
            ayuda="Opcional. La dirección de tu perfil: https://www.linkedin.com/in/…"
            error={!r.ok ? r.campos?.linkedin_url : undefined}
          >
            {/*
              Texto y no `type="url"`: el navegador rechazaría lo que más se
              pega —«linkedin.com/in/…», sin https— antes de que la acción
              pueda arreglarlo.
            */}
            <Texto
              name="linkedin_url"
              inputMode="url"
              autoComplete="url"
              defaultValue={linkedin}
              placeholder="https://www.linkedin.com/in/…"
            />
          </Campo>
          <div>
            <Boton variante="secundario">Guardar mis datos</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/** La sala fija de una persona de IWL. Vacía, cada videollamada tiene la suya */
export function MiSala({ actual }: { actual: string }) {
  return (
    <Formulario accion={guardarMiSala} className="gap-4">
      {(r) => (
        <>
          <Campo
            etiqueta="Enlace de mi sala"
            ayuda="El permanente, no el de una reunión suelta. Déjalo vacío para no usar ninguna"
            error={!r.ok ? r.campos?.sala : undefined}
          >
            <Texto name="sala" inputMode="url" autoComplete="off" defaultValue={actual} placeholder="meet.google.com/…" />
          </Campo>
          <div>
            <Boton variante="secundario">Guardar mi sala</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/** El resumen diario de avisos por correo: diario o nunca */
export function ResumenAvisos({ actual }: { actual: "diario" | "nunca" }) {
  return (
    <Formulario accion={guardarResumenAvisos} className="gap-3">
      {() => (
        <>
          <fieldset className="flex flex-col gap-2 text-sm text-titular">
            <legend className="sr-only">Resumen de avisos por correo</legend>
            <label className="flex items-center gap-2">
              <input type="radio" name="resumen_avisos" value="diario" defaultChecked={actual === "diario"} />
              Cada mañana, si tengo alguno abierto
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="resumen_avisos" value="nunca" defaultChecked={actual === "nunca"} />
              Nunca
            </label>
          </fieldset>
          <div>
            <Boton variante="secundario">Guardar la preferencia</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

"use client";

import { useState } from "react";
import { configurarConvocatoria } from "@/lib/acciones/candidaturas";
import { Estado } from "@/components/ui/estado";
import { EnlacePublico } from "@/components/formularios/enlace-publico";
import { fecha } from "@/lib/utils";
import {
  AreaTexto,
  Boton,
  Campo,
  Desplegable,
  Formulario,
  Seleccion,
  Texto,
} from "@/components/ui/formulario";

/**
 * Abrir y cerrar la convocatoria.
 *
 * Es lo que decide si el formulario público admite candidaturas. Solo la
 * dirección: abrir una convocatoria es abrir una puerta a internet.
 */
export function Convocatoria({
  cohortes,
  base,
  publica,
}: {
  cohortes: {
    id: string;
    name: string;
    /** La casilla, tal como está */
    marcada: boolean;
    /** Si de verdad admite: la casilla y la fecha, con la regla de la base */
    admite: boolean;
    cierra: string | null;
    texto: string | null;
  }[];
  base: string;
  /** Lo que lee /presentarse ahora mismo, con su misma función */
  publica: { nombre: string; cierra: string | null } | null;
}) {
  const [elegida, setElegida] = useState(cohortes[0]?.id ?? "");
  const cohorte = cohortes.find((c) => c.id === elegida);

  return (
    <Desplegable titulo="Abrir o cerrar la convocatoria">
      <p className="mb-3 text-sm text-secundario">
        Con la convocatoria abierta, cualquiera puede presentarse en{" "}
        <code className="cifra text-xs text-acento-texto">/presentarse</code>.
        Cerrada, esa página dice que ahora mismo no hay convocatoria y no
        admite nada.
      </p>

      <Formulario accion={configurarConvocatoria}>
        {(r) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Cohorte">
                <Seleccion
                  name="cohort_id"
                  value={elegida}
                  onChange={(e) => setElegida(e.target.value)}
                >
                  {cohortes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                      {c.admite ? " · abierta" : c.marcada ? " · marcada, pero ya cerró" : ""}
                    </option>
                  ))}
                </Seleccion>
              </Campo>
              <Campo etiqueta="Admite candidaturas">
                <Seleccion
                  name="abierta"
                  key={elegida}
                  defaultValue={cohorte?.marcada ? "true" : ""}
                >
                  <option value="">No</option>
                  <option value="true">Sí</option>
                </Seleccion>
              </Campo>
              <Campo
                etiqueta="Cierra el"
                ayuda="Admite hasta las 23:59 de ese día, hora de Madrid."
                error={r.ok ? undefined : r.campos?.cierra}
              >
                <Texto
                  type="date"
                  name="cierra"
                  key={`${elegida}-cierra`}
                  defaultValue={cohorte?.cierra ?? ""}
                />
              </Campo>
            </div>
            <Campo
              etiqueta="Qué lee quien se presenta"
              ayuda="A quién va dirigida y qué se le pide."
              error={r.ok ? undefined : r.campos?.texto}
            >
              {/* Sin su valor, cada guardado dejaba el texto en blanco */}
              <AreaTexto
                name="texto"
                rows={4}
                key={`${elegida}-texto`}
                defaultValue={cohorte?.texto ?? ""}
              />
            </Campo>
            <Boton>Guardar</Boton>
          </>
        )}
      </Formulario>

      {/*
        La comprobación, fuera del formulario y leída en el servidor con la
        misma función que usa la página pública: al guardar, la pantalla se
        refresca y esto dice lo que va a ver quien abra el enlace, no lo que
        se acaba de marcar (REVISION, 21 dic).
      */}
      <div className="mt-5 flex flex-col gap-3 border-t border-filete pt-4" data-comprobacion-convocatoria>
        <p className="flex flex-wrap items-center gap-2 text-sm text-titular">
          La página pública admite candidaturas:
          {publica ? (
            <Estado valor="hecho" rotulo="Sí" />
          ) : (
            <Estado valor="vencido" rotulo="No" />
          )}
          <span className="text-xs text-secundario">
            {publica
              ? `${publica.nombre}${publica.cierra ? `, hasta el ${fecha(publica.cierra)}` : ""}`
              : "Quien abra el enlace leerá que no hay convocatoria abierta."}
          </span>
        </p>
        <EnlacePublico base={base} />
      </div>
    </Desplegable>
  );
}

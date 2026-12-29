"use client";

import { useState } from "react";
import { guardarContrafirmante, guardarPlantillaMentor } from "@/lib/acciones/mentor";
import { VistaPrevia } from "@/components/formularios/nda-iwl";
import { AreaTexto, Boton, Campo, Formulario, Seleccion, Texto } from "@/components/ui/formulario";
import { erroresPlantillaMentor } from "@/lib/mentor-texto";
import { faltanMarcas } from "@/lib/nda-formato";

/** La plantilla del Acuerdo de mentor: el mismo editor que la del NDA */
export function PlantillaMentorEditor({ vigente }: { vigente: string }) {
  const [texto, setTexto] = useState(vigente);
  const problemas = [faltanMarcas(texto), ...erroresPlantillaMentor(texto)].filter((p): p is string => !!p);
  return (
    <Formulario accion={guardarPlantillaMentor} className="px-4 py-4">
      {(r) => (
        <>
          <Campo
            etiqueta="Texto del Acuerdo de mentor"
            ayuda="Con su Anexo I. Pega el .md abierto como texto, con sus marcas. Guardarlo crea una versión nueva: las firmas hechas no cambian."
            error={r.ok ? undefined : r.campos?.texto}
          >
            <AreaTexto name="texto" rows={14} defaultValue={vigente} onChange={(e) => setTexto(e.currentTarget.value)} />
          </Campo>
          {texto.trim() ? (
            <section aria-label="Vista previa del Acuerdo de mentor" className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-titular">Vista previa, antes de guardar</h3>
              <VistaPrevia problemas={problemas} texto={texto} />
            </section>
          ) : null}
          <div>
            <Boton>Guardar como versión nueva</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

export function QuienContrafirma({
  personas,
  actual,
}: {
  personas: { id: string; nombre: string }[];
  actual: { profile_id: string; nombre: string; cargo: string } | null;
}) {
  return (
    <Formulario accion={guardarContrafirmante} className="px-4 py-4">
      {(r) => (
        <>
          <Campo
            etiqueta="Quién contrafirma por IWL"
            ayuda="La administradora que sale en el texto. Solo esa cuenta puede contrafirmar"
            error={r.ok ? undefined : r.campos?.profile_id}
          >
            <Seleccion name="profile_id" required defaultValue={actual?.profile_id ?? ""}>
              <option value="">Elige…</option>
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </Seleccion>
          </Campo>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Su nombre, como sale en el texto" error={r.ok ? undefined : r.campos?.nombre}>
              <Texto name="nombre" required defaultValue={actual?.nombre ?? ""} />
            </Campo>
            <Campo etiqueta="Su cargo, como sale en el texto" error={r.ok ? undefined : r.campos?.cargo}>
              <Texto name="cargo" required defaultValue={actual?.cargo ?? "Administradora"} />
            </Campo>
          </div>
          <div>
            <Boton variante="secundario">Guardar quién contrafirma</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

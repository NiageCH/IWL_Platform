import { redirect } from "next/navigation";
import { clienteServidor, personaActual } from "@/lib/supabase/servidor";
import { Marco } from "@/components/marco";
import { PrimeraVez } from "@/components/vistas/primera-vez";
import { BotonSalir } from "@/components/boton-salir";
import {
  CandidaturaPublica,
  type VistaCandidata,
} from "@/components/vistas/candidatura-publica";
import { SalaDeDatosCandidata } from "@/components/formularios/sala-candidata";
import { leerNda } from "@/lib/datos/nda";
import { AbrirNda } from "@/components/formularios/abrir-nda";
import { TarjetaReunion } from "@/components/vistas/reunion-candidata";
import { leerReunionDeElla } from "@/lib/datos/reuniones";

export const metadata = { title: "Tu candidatura · Plataforma IWL" };

/**
 * La candidatura vista por quien la presentó, ya con cuenta.
 *
 * Es a donde llega una cuenta de candidata sin compañía. Lo mismo que veía
 * por el enlace, más la sala de datos. Al crearse la compañía con el acta de
 * preselección pasa a fundadora, y desde entonces entra en su proyecto.
 */
export default async function MiCandidatura() {
  const persona = await personaActual();
  if (!persona) redirect("/entrar");
  if (persona.role !== "candidata") redirect("/");

  const supabase = await clienteServidor();
  const [{ data }, { data: peticiones }] = await Promise.all([
    supabase.rpc("mi_candidatura"),
    supabase.rpc("mis_peticiones"),
  ]);
  const vista = (data as VistaCandidata[] | null)?.[0];

  if (!vista) redirect("/sin-compania");

  const [nda, reunion, { data: documentos }] = await Promise.all([
    leerNda(vista.id),
    leerReunionDeElla(),
    supabase
      .from("candidatura_documentos")
      .select("id, nombre, tipo")
      .eq("candidatura_id", vista.id)
      .not("tipo", "is", null)
      .order("created_at"),
  ]);
  const entregados = (peticiones ?? []).reduce(
    (n: number, p: { entregados?: number }) => n + (p.entregados ?? 0),
    0,
  );

  return (
    <Marco tema="oscuro">
      <PrimeraVez vista={Boolean(persona.guia_vista_at)} rol={persona.role} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-16">
        <div className="mb-8 flex justify-end">
          <BotonSalir />
        </div>

        {nda?.firmado_at && vista.puede_subir && entregados === 0 ? (
          <p className="tarjeta mb-6 p-5 text-sm text-titular" role="status">
            Ya puedes empezar: abajo tienes lo que te pedimos.
          </p>
        ) : null}
        {nda?.documento_id || nda?.evidencia_url ? (
          <div className="mb-6">
            <AbrirNda candidaturaId={vista.id} />
          </div>
        ) : null}

        {/* La reunión, si hay una en juego: es su siguiente paso */}
        {reunion ? <TarjetaReunion reunion={reunion} /> : null}

        <CandidaturaPublica vista={vista} documentos={documentos ?? []} />

        {vista.puede_subir ? (
          <div className="tarjeta mt-6 p-6">
            <h2 className="mb-1 text-base font-semibold text-titular">
              Documentación del due diligence
            </h2>
            <p className="mb-5 text-sm text-secundario">
              Aquí sí se sube el fichero, no un enlace: a partir del NDA la
              información es confidencial y se queda en la plataforma, no en
              una carpeta compartida.
            </p>
            <SalaDeDatosCandidata peticiones={peticiones ?? []} />
          </div>
        ) : null}
      </main>
    </Marco>
  );
}

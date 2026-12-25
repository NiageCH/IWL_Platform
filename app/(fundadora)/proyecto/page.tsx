import { ListaDeEntrada } from "@/components/vistas/hoja";
import { leerListaEntrada } from "@/lib/datos/hoja";
import { companiaDeLaPersona } from "@/lib/datos/sesion";
import { CabeceraProyecto } from "@/components/cabecera-proyecto";
import { leerMovimiento } from "@/lib/datos/movimiento";
import { VistaResumen } from "@/components/vistas/resumen";
import { EntradaFundadora } from "@/components/vistas/entrada";
import { EquipoIwl } from "@/components/vistas/equipo-iwl";
import { clienteServidor, personaActual } from "@/lib/supabase/servidor";
import { leerAvisosParaMi } from "@/lib/datos/onboarding";
import { AvisosParaMi } from "@/components/vistas/alta";
import { leerLoQueLeToca } from "@/lib/datos/le-toca";
import { leerReunionDeElla } from "@/lib/datos/reuniones";
import { TarjetaReunion } from "@/components/vistas/reunion-candidata";

export default async function ResumenProyecto() {
  const resumen = await companiaDeLaPersona();
  const movimiento = await leerMovimiento(resumen.compania.id);
  // Lo que le toca: confirmar horas (13 nov), el avance del mes y los hitos que vencen (20 nov)
  const persona = await personaActual();
  const [avisos, calculados] = await Promise.all([
    persona ? leerAvisosParaMi(persona.id) : Promise.resolve([]),
    resumen.compania.tramo === "entrada" ? Promise.resolve([]) : leerLoQueLeToca(resumen.compania.id),
  ]);

  const preseleccionada = resumen.compania.tramo === "entrada";
  /*
   * Sus reuniones de la preselección (REVISION, 23 dic), por su sesión: con
   * cuenta, su enlace privado ya no vale. La base la encuentra por su
   * perfil (`mi_candidatura_id`), igual que en «Tu candidatura».
   */
  const [lista, reunion] = preseleccionada
    ? await Promise.all([leerListaEntrada(resumen.compania.id), leerReunionDeElla()])
    : [null, null];

  // El borrador no le llega (RLS): lo que vea aquí ya se le ha propuesto
  let propuesta: string | null = null;
  if (preseleccionada) {
    const supabase = await clienteServidor();
    const { data } = await supabase
      .from("annexes")
      .select("status")
      .eq("company_id", resumen.compania.id)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();
    propuesta = data?.status ?? null;
    // Propuesto antes y ahora en borrador: IWL prepara otra (REVISION, 23 dic)
    if (!propuesta) {
      const { count } = await supabase
        .from("anexo_versiones")
        .select("id", { count: "exact", head: true })
        .eq("company_id", resumen.compania.id);
      if (count) propuesta = "en_revision";
    }
  }

  return (
    <>
      <CabeceraProyecto resumen={resumen}
        movimiento={movimiento} base="/proyecto" seccionActiva="resumen" />
      <main className="mx-auto w-full max-w-6xl px-6 py-8">
        <AvisosParaMi avisos={avisos} calculados={calculados} titulo="Te toca" />
        {reunion ? (
          <div className="mb-8">
            <TarjetaReunion reunion={reunion} />
          </div>
        ) : null}
        {preseleccionada ? <EntradaFundadora compania={resumen.compania} propuesta={propuesta} /> : null}
        {/* Su lista de entrada: «Diagnóstico» o «Lo que ya tenéis» (REVISION, 22 nov) */}
        {lista && resumen.compania.situacion_societaria ? (
          <ListaDeEntrada lista={lista} companyId={resumen.compania.id} slug={resumen.compania.slug} contesta verifica={false} />
        ) : null}
        <VistaResumen resumen={resumen} />
        <EquipoIwl companyId={resumen.compania.id} />
      </main>
    </>
  );
}

import { clienteServidor } from "@/lib/supabase/servidor";
import { FormularioUmbralesAlta } from "@/components/formularios/umbrales-alta";
import { LugarNda, MarcadoresNda, PlantillaNda } from "@/components/formularios/nda-iwl";
import { PlantillaMentorEditor, QuienContrafirma } from "@/components/formularios/mentor-plantilla";
import { PlantillaAcuerdoEditor } from "@/components/formularios/acuerdo";
import { MARCADORES_ACUERDO, problemaAcuerdoParaProponer } from "@/lib/acuerdo-texto";
import { leerPlantillaAcuerdo } from "@/lib/datos/acuerdo";
import { comoContrafirmante, leerPlantillaMentor } from "@/lib/datos/mentor";
import { MARCADORES_MENTOR, problemaMentorParaEnviar } from "@/lib/mentor-texto";
import { nombrePersona } from "@/lib/etiquetas";
import { ModoPruebasCorreo } from "@/components/formularios/correo";
import { leerModoPruebasPantalla } from "@/lib/datos/modo-pruebas";
import { DiasAvance, HorquillaEquity, PlazosSinActaCampos, TarifaAnexo, TopeEntrada } from "@/components/formularios/entrada";
import { plazosSinActa } from "@/lib/embudo";
import { tarifaAnexo } from "@/lib/anexo";
import { problemaParaEnviar } from "@/lib/nda-texto";
import { faltanMarcas } from "@/lib/nda-formato";
import { fecha } from "@/lib/utils";
import { leerPlantillaVigente } from "@/lib/datos/nda";
import { ComiteDefecto } from "@/components/formularios/comite";
import { leerComiteDefecto, leerPersonasIwl } from "@/lib/datos/comite";
import {
  CeldaNumero,
  FilaTarifa,
  FormularioBandas,
  FormularioObjetivosTraccion,
  FormularioPesosMadurez,
  FormularioUmbrales,
  guardarPesoAreaAccion,
} from "@/components/formularios/admin";
import { Bloque, Metadato, TituloBloque } from "@/components/ui/primitivas";
import { euros, numero } from "@/lib/utils";

export const metadata = { title: "Programa y umbrales · Administración" };

interface Banda {
  codigo: string;
  nombre: string;
  desde: number;
  hasta: number;
}

/**
 * Lo que decide cuándo una compañía está lista y cuánto vale una hora.
 *
 * Los umbrales del estado invertible vivían en una constante de TypeScript.
 * El documento define «invertible» en prosa y deja los números abiertos, así
 * que son de IWL y se tocan desde aquí.
 */
export default async function AdminPrograma() {
  const supabase = await clienteServidor();

  const [ajustes, areas, tarifas, materias] = await Promise.all([
    supabase.from("platform_settings").select("key, value, description"),
    supabase
      .from("dd_areas")
      .select("id, name, weight, order_index")
      .eq("is_active", true)
      .order("order_index"),
    supabase
      .from("rate_cards")
      .select("id, profile_code, profile_name, applied_rate, market_rate, source")
      .is("valid_to", null)
      .order("applied_rate", { ascending: false }),
    supabase
      .from("contribution_subjects")
      .select("id, name, description, order_index")
      .eq("is_active", true)
      .order("order_index"),
  ]);

  const ajuste = (clave: string) =>
    (ajustes.data ?? []).find((a) => a.key === clave)?.value;

  const umbrales = (ajuste("umbrales_invertible") ?? {}) as {
    score_tecnico_minimo?: number;
    score_preparacion_minimo?: number;
    runway_minimo_meses?: number;
  };

  const bandas = (ajuste("bandas_preparacion") ?? []) as unknown as Banda[];
  const corte = (codigo: string, porDefecto: number) =>
    bandas.find((b) => b.codigo === codigo)?.hasta ?? porDefecto;

  const pesoTecnico = (ajuste("score_preparacion_peso_tecnico") ?? {}) as {
    peso?: number;
  };

  const pesosMadurez = (ajuste("pesos_madurez") ?? {}) as Record<string, number>;
  const objetivos = (ajuste("objetivos_traccion") ?? {}) as Record<string, number>;
  const [plantillaNda, personasIwl, comiteDefecto, plantillaMentor, direccion, plantillaAcuerdo] = await Promise.all([
    leerPlantillaVigente(),
    leerPersonasIwl(),
    leerComiteDefecto(),
    leerPlantillaMentor(),
    supabase.from("profiles").select("id, full_name, last_name, email").eq("role", "admin_iwl").eq("is_active", true).order("full_name"),
    leerPlantillaAcuerdo(),
  ]);
  const problemaAcuerdo = plantillaAcuerdo ? problemaAcuerdoParaProponer(plantillaAcuerdo.texto) : null;
  const contrafirmante = comoContrafirmante(ajuste("mentor_contrafirmante"));
  const problemaMentor = plantillaMentor ? problemaMentorParaEnviar(plantillaMentor.texto) : null;
  const umbralesAlta = (ajuste("onboarding_umbrales") ?? {}) as {
    atencion_dias?: number;
    vencido_dias?: number;
  };

  const modo = await leerModoPruebasPantalla();

  return (
    <div className="flex flex-col gap-6">
      {/* Arriba: es lo que más daño hace si se toca sin querer */}
      <Bloque id="modo-pruebas" className="scroll-mt-48">
        <TituloBloque accion={<Metadato>{modo.activo ? "Activo" : "Quitado"}</Metadato>}>
          Modo pruebas del correo
        </TituloBloque>
        <p className="border-b border-filete px-4 py-3 text-sm text-secundario">
          Mientras haya datos de prueba, nadie de fuera de IWL debe recibir un
          correo de la plataforma. En modo pruebas, un correo a otro dominio no
          sale: queda «Retenido» en Correos, donde se puede leer como si hubiera
          llegado. El resumen diario solo le llega a quien lo elija en Mi cuenta.
        </p>
        <ModoPruebasCorreo
          activo={modo.activo}
          dominios={modo.dominios}
          quitado={
            modo.quitadoAt
              ? `Lo quitó ${modo.quitadoPorNombre ?? "alguien de dirección"} el ${fecha(modo.quitadoAt)}`
              : null
          }
        />
      </Bloque>

      <Bloque elevacion={2}>
        <TituloBloque accion={<Metadato>Qué hace falta para estar listo</Metadato>}>
          Umbrales del estado invertible
        </TituloBloque>

        <FormularioUmbrales
          tecnico={umbrales.score_tecnico_minimo ?? 80}
          preparacion={umbrales.score_preparacion_minimo ?? 80}
          runway={umbrales.runway_minimo_meses ?? 6}
        />

        <p className="border-t border-filete px-4 py-3 text-xs text-metadato">
          Además de estos números, bloquean siempre: un hallazgo crítico abierto,
          un punto bloqueante en el due diligence y cualquier hito del Anexo que
          condicione el estado. Eso no se configura.
        </p>
      </Bloque>

      <Bloque>
        <TituloBloque accion={<Metadato>Cuándo avisa un paso parado</Metadato>}>
          Alta de las personas
        </TituloBloque>
        <p className="border-b border-filete px-4 py-3 text-sm text-secundario">
          Cada persona que se da de alta pasa por la cuenta, el primer acceso,
          la contraseña, el NDA y la documentación. Si lleva en el mismo paso
          más días de estos, su ficha y tu inicio lo marcan en atención o
          vencido, y el contador de la barra lo cuenta.
        </p>
        <FormularioUmbralesAlta
          atencion={umbralesAlta.atencion_dias ?? 5}
          vencido={umbralesAlta.vencido_dias ?? 10}
        />
      </Bloque>

      <Bloque>
        <TituloBloque
          accion={
            <Metadato>
              {plantillaNda
                ? `Versión ${plantillaNda.version} · ${fecha(plantillaNda.created_at)}`
                : "Sin texto todavía"}
            </Metadato>
          }
        >
          Plantilla del NDA
        </TituloBloque>
        <div className="flex flex-col gap-2 border-b border-filete px-4 py-3 text-sm text-secundario">
          <p>
            Es lo que acepta quien se presenta, con una casilla, antes de contar
            nada de su proyecto. Mientras esté vacía, no se puede presentar nadie.
          </p>
          <p>
            <strong className="text-titular">Aceptación con casilla.</strong>{" "}
            Luciana valida que sirve para el NDA antes de usarlo con fundadoras
            reales. La plataforma no redacta el texto: pega aquí el validado
            (en Drive, «IWL_NDA_PlantillaGenerica_ES_v2_20261110»).
          </p>
          <p>
            <strong className="text-titular">Cada candidata acepta su texto completado.</strong>{" "}
            Los huecos que dependen de ella van con marcadores —su nombre, su
            documento, si va como persona o como sociedad—, y antes de
            aceptarlo rellena lo suyo y lo ve ya escrito. Lo aceptado es ese texto.
          </p>
          {plantillaNda ? (
            problemaParaEnviar(plantillaNda.texto) ? (
              <p className="text-cuerpo" role="status">
                <strong className="text-titular">No se puede usar todavía.</strong>{" "}
                {problemaParaEnviar(plantillaNda.texto)} Mientras tanto no se puede
                presentar nadie: el NDA es lo primero que se acepta.
              </p>
            ) : (
              <p className="text-cuerpo">Lista: no le queda ningún hueco sin marcador.</p>
            )
          ) : null}
          {plantillaNda && faltanMarcas(plantillaNda.texto) ? (
            <p className="text-cuerpo" role="status">
              <strong className="text-titular">La versión vigente no lleva marcas de formato.</strong>{" "}
              Su PDF sale en un bloque corrido, sin títulos ni párrafos. Pega el .md abierto como
              texto y guárdalo como versión nueva; la vista previa de abajo enseña cómo saldrá.
            </p>
          ) : null}
          {plantillaNda ? (
            <p className="cifra text-xs text-metadato">
              Hash SHA-256 de la versión vigente: {plantillaNda.hash}
            </p>
          ) : null}
          <MarcadoresNda />
        </div>
        <PlantillaNda vigente={plantillaNda?.texto ?? ""} />
        <div className="border-t border-filete">
          <LugarNda lugar={typeof ajuste("nda_lugar") === "string" ? (ajuste("nda_lugar") as string) : "Málaga"} />
        </div>
      </Bloque>

      <Bloque id="acuerdo-incorporacion" className="scroll-mt-48">
        <TituloBloque
          accion={
            <Metadato>
              {plantillaAcuerdo
                ? `Versión ${plantillaAcuerdo.version} · ${fecha(plantillaAcuerdo.created_at)}`
                : "Sin texto todavía"}
            </Metadato>
          }
        >
          Plantilla del Acuerdo de incorporación
        </TituloBloque>
        <div className="flex flex-col gap-2 border-b border-filete px-4 py-3 text-sm text-secundario">
          <p>
            Las condiciones generales, iguales para toda la cohorte. Va dentro de cada propuesta, con su Anexo y su hoja
            de ruta: la fundadora lo lee, lo acepta y lo firma en la plataforma, y después firma IWL.
          </p>
          <p>
            La plataforma no redacta el texto: pega aquí el que valide Luciana. Las horas, el dinero, el equity y los
            hitos no van en él: están en el Anexo.
          </p>
          {plantillaAcuerdo ? (
            problemaAcuerdo ? (
              <p className="text-cuerpo" role="status">
                <strong className="text-titular">No se puede usar todavía.</strong> {problemaAcuerdo} Mientras tanto, las
                propuestas salen sin él y el Acuerdo se firma fuera.
              </p>
            ) : (
              <p className="text-cuerpo">Lista: no le queda ningún hueco sin marcador.</p>
            )
          ) : (
            <p className="text-cuerpo">
              Mientras esté vacía, las propuestas llevan solo el Anexo y la hoja de ruta, y el Acuerdo se firma fuera.
            </p>
          )}
          <p>
            Por IWL firma la misma persona que contrafirma los Acuerdos de mentor:{" "}
            {contrafirmante ? contrafirmante.nombre : "todavía no está elegida"}. Se cambia en el bloque de abajo.
          </p>
          {plantillaAcuerdo ? (
            <p className="cifra text-xs text-metadato [overflow-wrap:anywhere]">
              Hash SHA-256 de la versión vigente: {plantillaAcuerdo.hash}
            </p>
          ) : null}
          <MarcadoresNda marcadores={MARCADORES_ACUERDO} bloques={{}} />
        </div>
        <PlantillaAcuerdoEditor vigente={plantillaAcuerdo?.texto ?? ""} />
      </Bloque>

      <Bloque id="acuerdo-mentor" className="scroll-mt-48">
        <TituloBloque
          accion={
            <Metadato>
              {plantillaMentor
                ? `Versión ${plantillaMentor.version} · ${fecha(plantillaMentor.created_at)}`
                : "Sin texto todavía"}
            </Metadato>
          }
        >
          Plantilla del Acuerdo de mentor
        </TituloBloque>
        <div className="flex flex-col gap-2 border-b border-filete px-4 py-3 text-sm text-secundario">
          <p>
            Es lo que firma cada mentor al entrar por primera vez, con su Anexo I. Hasta que firmen las dos partes no ve
            ninguna compañía ni se le puede asignar. Mientras esté vacía, ningún mentor nuevo puede empezar.
          </p>
          <p>
            La plataforma no redacta el texto: pega aquí el que valide Luciana (en Drive,
            «IWL_AcuerdoMentor_PlantillaPlataforma_ES_v1_20261228»).
          </p>
          {plantillaMentor ? (
            problemaMentor ? (
              <p className="text-cuerpo" role="status">
                <strong className="text-titular">No se puede firmar todavía.</strong> {problemaMentor}
              </p>
            ) : (
              <p className="text-cuerpo">Lista: no le queda ningún hueco sin marcador.</p>
            )
          ) : (
            <p className="text-cuerpo">
              Al guardar la primera, los mentores que ya tienen compañías reciben una semana para firmarla, y te sale un
              aviso con la lista.
            </p>
          )}
          {plantillaMentor && contrafirmante && !plantillaMentor.texto.includes(contrafirmante.nombre) ? (
            <p className="text-cuerpo" role="status">
              <strong className="text-titular">El texto no nombra a {contrafirmante.nombre}.</strong> Quien contrafirma
              tiene que ser quien sale en el Acuerdo: revisa el nombre de abajo o el texto.
            </p>
          ) : null}
          {plantillaMentor ? (
            <p className="cifra text-xs text-metadato [overflow-wrap:anywhere]">
              Hash SHA-256 de la versión vigente: {plantillaMentor.hash}
            </p>
          ) : null}
          <MarcadoresNda marcadores={MARCADORES_MENTOR} bloques={{}} />
        </div>
        <PlantillaMentorEditor vigente={plantillaMentor?.texto ?? ""} />
        <div className="border-t border-filete">
          <QuienContrafirma
            personas={(direccion.data ?? []).map((p) => ({ id: p.id, nombre: nombrePersona(p) }))}
            actual={contrafirmante}
          />
        </div>
      </Bloque>

      <Bloque>
        <TituloBloque accion={<Metadato>Aviso de dirección</Metadato>}>
          Reunida y sin acta de comité
        </TituloBloque>
        <p className="border-b border-filete px-4 py-3 text-sm text-secundario">
          Con la reunión hecha y anotada, y sin acta, en tus avisos sale «¿La
          llevamos a comité o la descartamos?». Los días cuentan desde la
          última reunión.
        </p>
        <PlazosSinActaCampos {...plazosSinActa(ajuste("reunion_sin_acta_dias"))} />
      </Bloque>

      <Bloque>
        <TituloBloque accion={<Metadato>No se trabaja sin Acuerdo</Metadato>}>
          Entrada con diagnóstico
        </TituloBloque>
        <p className="border-b border-filete px-4 py-3 text-sm text-secundario">
          En idea, la preselección es un diagnóstico corto para decidir, no
          para construir. Al llegar a estos días sin Acuerdo, sale en
          atención en «Preseleccionadas», en el Embudo, y en tus avisos; a
          la semana, vencida. Con
          due diligence (MVP y facturando) no hay tope: el due diligence ya
          tiene sus avisos.
        </p>
        <TopeEntrada dias={typeof ajuste("entrada_tope_diagnostico_dias") === "number" ? (ajuste("entrada_tope_diagnostico_dias") as number) : 14} />
      </Bloque>

      <Bloque>
        <TituloBloque accion={<Metadato>Lo que le toca a ella</Metadato>}>
          Avance del mes
        </TituloBloque>
        <p className="border-b border-filete px-4 py-3 text-sm text-secundario">
          Desde ese día, en su inicio sale «Carga el avance de noviembre ·
          Cargar» hasta que lo entregue. Pasado el día de vencimiento del mes
          siguiente, sale vencido.
        </p>
        <DiasAvance
          aviso={Number((ajuste("avance_mes_dia_aviso") as { dia?: number } | undefined)?.dia ?? 25)}
          limite={Number((ajuste("update_mensual_dia_limite") as { dia?: number } | undefined)?.dia ?? 10)}
        />
      </Bloque>

      <Bloque>
        <TituloBloque accion={<Metadato>La fija Luciana</Metadato>}>
          Horquilla de equity por estadio
        </TituloBloque>
        <p className="border-b border-filete px-4 py-3 text-sm text-secundario">
          Entrar antes cuesta más equity: la horquilla de idea es más alta que
          la de facturando. Al proponer un Anexo se enseña como
          referencia, y salirse de ella pide el motivo, que queda en el
          registro. Vacía, no se comprueba nada.
        </p>
        <HorquillaEquity
          horquillas={(ajuste("equity_horquilla") ?? {}) as Record<string, { min: number | null; max: number | null }>}
        />
      </Bloque>

      <Bloque>
        <TituloBloque accion={<Metadato>{comiteDefecto.length} personas</Metadato>}>
          Comité por defecto
        </TituloBloque>
        <p className="border-b border-filete px-4 py-3 text-sm text-secundario">
          Salen marcadas al redactar cada acta de comité, y se pueden cambiar
          en ella. El acta se cierra cuando firman todas las que estén
          marcadas.
        </p>
        <ComiteDefecto personas={personasIwl} marcados={comiteDefecto} />
      </Bloque>

      <Bloque>
        <TituloBloque accion={<Metadato>Cómo se mide el avance</Metadato>}>
          Ejes de madurez
        </TituloBloque>

        <p className="border-b border-filete px-4 py-3 text-sm text-secundario">
          El score técnico dice si la tecnología aguanta y el de preparación si
          el expediente está en orden. El índice de madurez contesta a otra
          pregunta: si el proyecto está más maduro que cuando entró. Se compara
          contra la línea base congelada, y la comparación usa siempre estos
          pesos en los dos extremos, así que cambiarlos mueve las dos figuras a
          la vez y el salto entre ellas sigue siendo comparable.
        </p>

        <FormularioPesosMadurez pesos={pesosMadurez} />

        <div className="border-t border-filete">
          <TituloBloque accion={<Metadato>Referencia del eje de tracción</Metadato>}>
            Ingreso recurrente esperado por etapa
          </TituloBloque>
          <FormularioObjetivosTraccion objetivos={objetivos} />
        </div>
      </Bloque>

      <Bloque>
        <TituloBloque accion={<Metadato>Cómo se lee la cohorte</Metadato>}>
          Bandas de preparación
        </TituloBloque>

        <FormularioBandas
          cortes={{
            inicio: corte("inicio", 40),
            desarrollo: corte("en_desarrollo", 65),
            consolidada: corte("consolidada", 85),
          }}
        />
      </Bloque>

      <Bloque>
        <TituloBloque
          accion={
            <Metadato>
              La técnica pesa {numero(pesoTecnico.peso ?? 2, 1)}
            </Metadato>
          }
        >
          Pesos de las áreas de due diligence
        </TituloBloque>

        <ul className="divide-y divide-filete">
          {(areas.data ?? []).map((a) => (
            <li key={a.id} className="flex items-center gap-4 px-4 py-2.5">
              <span className="flex-1 text-sm text-titular">{a.name}</span>
              <CeldaNumero
                accion={guardarPesoAreaAccion}
                id={a.id}
                campo="weight"
                valor={Number(a.weight)}
                paso="0.5"
                max="10"
                ancho="w-20"
              />
            </li>
          ))}
        </ul>

        <p className="border-t border-filete px-4 py-3 text-xs text-metadato">
          El score de preparación es la media ponderada de estas áreas más el
          score técnico, que entra como una área más con su propio peso.
        </p>
      </Bloque>

      <Bloque>
        <TituloBloque accion={<Metadato>Aplicada y de mercado, por hora</Metadato>}>
          Tarifas
        </TituloBloque>

        <ul className="divide-y divide-filete">
          {(tarifas.data ?? []).map((t) => (
            <li key={t.id} className="px-4 py-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="w-48 shrink-0 text-sm text-titular">
                  {t.profile_name}
                  <span className="cifra block text-xs text-metadato">
                    {t.profile_code}
                  </span>
                </span>
                <FilaTarifa
                  id={t.id}
                  aplicada={Number(t.applied_rate)}
                  mercado={Number(t.market_rate)}
                  fuente={t.source}
                />
                <span className="flex-1" />
                <span className="cifra text-xs text-acento-texto">
                  {euros(Number(t.market_rate) - Number(t.applied_rate))} de
                  aportación por hora
                </span>
              </div>
            </li>
          ))}
        </ul>

        <p className="border-t border-filete px-4 py-3 text-xs text-metadato">
          Cambiar una tarifa no toca las horas ya imputadas: cada línea guardó la
          suya el día que se registró. Lo que cambia es lo que se aplicará de
          aquí en adelante.
        </p>
        <div className="border-t border-filete">
          <TarifaAnexo eurosHora={tarifaAnexo(ajuste("anexo_tarifa_hora"))} />
        </div>
      </Bloque>

      <Bloque>
        <TituloBloque accion={<Metadato>Dónde se imputan las horas</Metadato>}>
          Materias de la aportación
        </TituloBloque>

        <ul className="divide-y divide-filete">
          {(materias.data ?? []).map((m) => (
            <li key={m.id} className="px-4 py-2.5">
              <span className="text-sm text-titular">{m.name}</span>
              {m.description ? (
                <span className="block text-xs text-secundario">{m.description}</span>
              ) : null}
            </li>
          ))}
        </ul>
      </Bloque>
    </div>
  );
}

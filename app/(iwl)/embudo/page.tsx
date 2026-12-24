import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CheckCircle2,
  FileSignature,
  Inbox,
  XCircle,
} from "lucide-react";
import { personaActual } from "@/lib/supabase/servidor";
import { capacidades } from "@/lib/permisos";
import { convocatoriaPublica, leerConvocatorias, leerEmbudo } from "@/lib/datos/candidaturas";
import { Estado } from "@/components/ui/estado";
import { ChipCompania } from "@/components/chip-compania";
import { EmbudoVisual, FilaCandidatura } from "@/components/embudo-visual";
import { DistintivoDemo } from "@/components/ui/distintivo-demo";
import {
  Bloque,
  Cifra,
  Metadato,
  SinDatos,
  TituloBloque,
} from "@/components/ui/primitivas";
import { Convocatoria } from "@/components/formularios/convocatoria";
import { EnlacePublico } from "@/components/formularios/enlace-publico";
import { direccionBase } from "@/lib/direccion";
import { leerEnEntrada } from "@/lib/datos/entrada";
import { Preseleccionadas } from "@/components/vistas/en-entrada";
import { FUERA_DEL_RECORRIDO, RECORRIDO, nombrePaso, paso, tonoPaso } from "@/lib/embudo";
import { equity, fecha, numero, porcentaje } from "@/lib/utils";

export const metadata = { title: "Embudo · Plataforma IWL" };

/**
 * El embudo de selección (§ proceso de convocatoria).
 *
 * Lo que pasa antes de que una startup sea compañía: quién se ha presentado,
 * por dónde va cada una, cuáles se descartaron y por qué.
 *
 * Arriba el recorrido con su cuenta por paso, que es la foto que se mira
 * todos los días. Debajo las candidaturas abiertas, y al final lo cerrado.
 */
export default async function Embudo() {
  const persona = await personaActual();
  if (!persona) redirect("/entrar");
  if (!capacidades(persona.role).verEmbudo) redirect("/");

  const {
    abiertas,
    sinEnviar,
    cuentaSinEnviar,
    firmadas,
    descartadas,
    cuentas,
    porPaso,
    descartesPorPaso,
    conversion,
  } = await leerEmbudo();

  /*
   * Si está abierta lo decide la misma función que usa /presentarse, no la
   * casilla. Eran dos reglas: el Embudo miraba la casilla y la página
   * pública también la fecha, y Luciana vio «abierta» aquí con la página
   * cerrada (REVISION, 21 dic).
   */
  const [convocatorias, abierta, preseleccionadas] = await Promise.all([
    leerConvocatorias(),
    convocatoriaPublica(),
    leerEnEntrada(),
  ]);
  // Marcadas como abiertas, pero con la fecha de cierre ya pasada
  const caducadas = convocatorias.filter((c) => c.marcada && !c.admite);
  const base = direccionBase();

  /*
   * «NDA enviado» y «En entrada» son del proceso anterior: no son pasos del
   * recorrido. Si alguna está ahí, sale en su línea debajo, con lo que hay
   * que hacer, para que no desaparezca de la cuenta.
   */
  const fueraDelRecorrido = abiertas.filter((c) => (FUERA_DEL_RECORRIDO as readonly string[]).includes(c.estado ?? ""));

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-10 lg:px-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="titular-marca text-3xl text-titular sm:text-4xl">
            Embudo
          </h1>
          <p className="mt-2 max-w-3xl text-base leading-relaxed text-secundario">
            Desde que una startup se presenta hasta que firma o se descarta.
            {abierta ? (
              <>
                {" "}
                La convocatoria de <strong>{abierta.nombre}</strong> está abierta
                {abierta.cierra ? ` hasta el ${fecha(abierta.cierra)}` : ""}
                .
              </>
            ) : (
              " Ahora mismo no hay ninguna convocatoria abierta."
            )}
          </p>
        </div>
      </header>

      {caducadas.map((c) => (
        <div key={c.id} className="tarjeta mb-6 flex flex-wrap items-center gap-3 p-4">
          <Estado valor="atencion" rotulo="No admite" />
          <p className="text-sm text-titular">
            {c.nombre}: marcada como abierta, pero cerró el {fecha(c.cierra)}. Cambia la fecha de cierre en
            «Abrir o cerrar la convocatoria».
          </p>
        </div>
      ))}

      {/*
        La dirección donde se presenta la gente, a la vista.
        
        Estaba solo en el código: para repartirla había que acordarse de la
        ruta y escribirla a mano. Es el enlace que va a un correo o a
        LinkedIn, así que vive aquí, al lado de dónde se abre y se cierra.
      */}
      {abierta ? (
        <div className="tarjeta mb-8 p-5">
          <p className="mb-1 text-sm font-medium text-titular">
            Reparte esta dirección
          </p>
          <p className="mb-3 text-xs text-metadato">
            Ahí se presentan las startups. Mientras la convocatoria esté
            abierta, admite candidaturas; al cerrarla, dice que no hay
            ninguna en curso.
          </p>
          <EnlacePublico base={base} />
        </div>
      ) : null}

      <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Bloque elevacion={2} className="p-6">
          <Cifra
            destacada
            icono={Inbox}
            tono="acento"
            etiqueta="En proceso"
            valor={numero(cuentas.abiertas)}
            nota="Candidaturas vivas ahora mismo"
          />
        </Bloque>
        <Bloque className="p-6">
          <Cifra
            icono={CheckCircle2}
            etiqueta="Seleccionadas"
            valor={numero(cuentas.firmadas)}
            nota="Han firmado: ya están en la Cartera"
          />
        </Bloque>
        <Bloque className="p-6">
          <Cifra
            icono={XCircle}
            tono="mal"
            etiqueta="Descartadas"
            valor={numero(cuentas.descartadas)}
            nota="Con su motivo apuntado"
          />
        </Bloque>
        <Bloque className="p-6">
          <Cifra
            icono={FileSignature}
            etiqueta="De cada 100 cerradas, se seleccionan"
            valor={conversion === null ? "—" : porcentaje(conversion, 0)}
            nota={
              conversion === null
                ? "Hacen falta cinco cerradas para que signifique algo"
                : "Sobre seleccionadas más descartadas"
            }
          />
        </Bloque>
      </div>

      {/*
        El recorrido, como un embudo.
        
        Eran ocho celdas con pastilla, cifra y dos líneas de descripción
        cada una: media pantalla para repetir las cuatro cifras de arriba,
        y sin que se leyera como un recorrido. Ahora el ancho de cada barra
        es su cuenta, así que el estrechamiento se ve solo.
      */}
      <Bloque className="mb-8">
        <TituloBloque accion={<Metadato>Cada una cuenta una vez</Metadato>}>
          El recorrido
        </TituloBloque>
        {/*
          Cada casilla cuenta dónde está cada una ahora, no por dónde ha
          pasado. Sin decirlo, «NDA aceptado: 0» con una en revisión que lo
          había aceptado parecía un error (REVISION, 23 dic).
        */}
        <p className="px-5 pt-3 text-sm text-secundario">Dónde está cada una ahora.</p>
        <EmbudoVisual
          pasos={RECORRIDO.map((p) => ({
            codigo: p.codigo,
            nombre: p.nombre,
            cuenta: porPaso.get(p.codigo) ?? 0,
          }))}
        />
        {fueraDelRecorrido.length > 0 ? (
          <div className="border-t border-filete px-5 py-3" data-fuera-del-recorrido>
            <p className="flex flex-wrap items-center gap-2 text-sm text-titular">
              <Estado valor="atencion" rotulo="Fuera del recorrido" />
              {fueraDelRecorrido.length === 1
                ? "1 está en un paso que ya no es del recorrido. Muévela desde su ficha."
                : `${fueraDelRecorrido.length} están en un paso que ya no es del recorrido. Muévelas desde su ficha.`}
            </p>
            <ul className="mt-2 flex flex-col gap-1">
              {fueraDelRecorrido.map((c) => (
                <li key={c.id} className="flex flex-wrap items-baseline gap-x-3 text-sm">
                  <Link href={`/embudo/${c.id}#pasos`} className="enlace text-titular">
                    {c.nombre}
                  </Link>
                  <span className="text-xs text-metadato">{paso(c.estado ?? "presentada").nombre}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {/*
          Las que aceptaron el NDA y no han enviado: no son candidaturas
          todavía, así que no van en el recorrido ni en los totales.
        */}
        {sinEnviar.length > 0 ? (
          <details className="border-t border-filete px-5 py-3" data-sin-enviar>
            <summary className="accion inline-flex cursor-pointer text-sm text-titular">
              {cuentaSinEnviar === 1
                ? "1 ha aceptado el NDA y no ha enviado la candidatura"
                : `${cuentaSinEnviar} han aceptado el NDA y no han enviado la candidatura`}
              {sinEnviar.length > cuentaSinEnviar ? ` (más ${sinEnviar.length - cuentaSinEnviar} de demostración)` : ""}
            </summary>
            <ul className="mt-2 flex flex-col gap-1">
              {sinEnviar.map((c) => (
                <li key={c.id} className="flex flex-wrap items-baseline gap-x-3 text-sm">
                  <Link href={`/embudo/${c.id}`} className="enlace text-titular">
                    {c.nombre}
                  </Link>
                  {c.is_demo ? <DistintivoDemo compacto que="candidatura" /> : null}
                  <span className="text-xs text-metadato">
                    {c.nda ? `NDA aceptado el ${fecha(c.nda.aceptado)}` : "Sin NDA"}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </Bloque>

      {/*
        Las preseleccionadas, con su due diligence y el paso que les toca
        (REVISION, 23 dic). Era el bloque «En entrada» de la Cartera: no
        son compañías de la cohorte hasta que firman.
      */}
      <Preseleccionadas filas={preseleccionadas} direccion={base} />

      <Bloque className="mb-8">
        <TituloBloque
          accion={<Metadato>{cuentas.abiertas} en proceso</Metadato>}
        >
          Candidaturas abiertas
        </TituloBloque>

        {abiertas.length === 0 ? (
          <SinDatos>
            No hay ninguna candidatura en proceso. Cuando alguien se presente
            por el formulario aparecerá aquí.
          </SinDatos>
        ) : (
          <ul className="divide-y divide-filete">
            {abiertas.map((c) => (
              <FilaCandidatura
                key={c.id}
                id={c.id!}
                nombre={c.nombre ?? "Sin nombre"}
                sector={c.sector}
                paso={nombrePaso(c.estado ?? "presentada")}
                tono={tonoPaso(c.estado ?? "presentada")}
                demo={c.is_demo ?? false}
                filtro={c.estado === "presentada" && c.filtro && c.filtro !== "pasa" ? c.filtro : null}
                nda={c.nda}
              >
                <ChipCompania nombre={c.nombre ?? ""} />
              </FilaCandidatura>
            ))}
          </ul>
        )}
      </Bloque>

      <div className="grid gap-6 lg:grid-cols-2">
        <Bloque>
          <TituloBloque accion={<Metadato>Ya en la Cartera</Metadato>}>
            Seleccionadas
          </TituloBloque>
          {firmadas.length === 0 ? (
            <SinDatos>
              Todavía no ha firmado ninguna. Una preseleccionada llega aquí cuando el comité de
              selección dice que entra y firman las dos partes el Acuerdo.
            </SinDatos>
          ) : (
            <ul className="divide-y divide-filete">
              {firmadas.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center gap-3 px-5 py-3"
                >
                  <ChipCompania nombre={c.nombre ?? ""} />
                  <span className="min-w-0 flex-1">
                    <Link
                      href={`/embudo/${c.id}`}
                      className="enlace block truncate text-sm text-titular"
                    >
                      {c.nombre}
                    </Link>
                    {c.is_demo ? <DistintivoDemo compacto que="candidatura" /> : null}
                    <span className="block text-xs text-metadato">
                      Firmó el {c.acuerdo_firmado_on ?? "—"}
                      {c.equity_pct !== null
                        ? ` · ${equity(c.equity_pct)} de equity`
                        : ""}
                    </span>
                  </span>
                  {c.company_slug ? (
                    <Link
                      href={`/cartera/${c.company_slug}`}
                      className="enlace shrink-0 text-xs text-acento-texto"
                    >
                      Ver su ficha
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Bloque>

        <Bloque>
          <TituloBloque accion={<Metadato>Con su motivo</Metadato>}>
            Descartadas
          </TituloBloque>

          {descartesPorPaso.length > 0 ? (
            <div className="border-b border-filete px-5 py-3">
              <p className="mb-2 text-xs text-metadato">
                Dónde se caen. Es la pregunta por la que se cambia un proceso.
              </p>
              <ul className="flex flex-wrap gap-2">
                {descartesPorPaso.map((d) => (
                  <li key={d.paso} className="pastilla">
                    {d.nombre} · {d.cuenta}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {descartadas.length === 0 ? (
            <SinDatos>No se ha descartado ninguna todavía.</SinDatos>
          ) : (
            <ul className="divide-y divide-filete">
              {descartadas.slice(0, 8).map((c) => (
                <li key={c.id} className="px-5 py-3">
                  <Link
                    href={`/embudo/${c.id}`}
                    className="enlace text-sm text-titular"
                  >
                    {c.nombre}
                  </Link>
                  {c.is_demo ? (
                    <>
                      {" "}
                      <DistintivoDemo compacto que="candidatura" />
                    </>
                  ) : null}
                  <p className="text-xs text-metadato">
                    {c.descartada_desde
                      ? `En ${nombrePaso(c.descartada_desde).toLowerCase()} · `
                      : ""}
                    {c.descartada_motivo}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Bloque>
      </div>

      {/*
        Sin alta a mano (REVISION, 24 dic, punto 5): toda candidatura entra
        por /presentarse, con el NDA. Si IWL quiere invitar a alguien, le
        manda el enlace de arriba.
      */}
      <div className="mt-8 flex flex-col gap-4">
        {persona.role === "admin_iwl" ? (
          <Bloque>
            <Convocatoria
              base={base}
              publica={abierta ? { nombre: abierta.nombre, cierra: abierta.cierra } : null}
              cohortes={convocatorias.map((c) => ({
                id: c.id,
                name: c.nombre,
                marcada: c.marcada,
                admite: c.admite,
                cierra: c.cierra,
                texto: c.texto,
              }))}
            />
          </Bloque>
        ) : null}
      </div>
    </main>
  );
}

import Link from "next/link";
import { clienteServidor, personaActual } from "@/lib/supabase/servidor";
import { nombreCompleto } from "@/lib/etiquetas";
import {
  ContrafirmarPropuesta,
  FirmarAnexoAceptado,
  FirmarAcuerdoCompania,
  CambiarEstadio,
  ProponerAnexo,
  ResponderComentarioAnexo,
  VolverABorrador,
} from "@/components/formularios/acuerdo";
import { EnviarAcceso } from "@/components/formularios/candidatura";
import { LineaAcceso } from "@/components/vistas/acceso";
import { leerAcceso } from "@/lib/datos/acceso-candidata";
import { Boton } from "@/components/ui/formulario";
import { Metadato } from "@/components/ui/primitivas";
import type { Situacion } from "@/lib/societario";
import { Estado } from "@/components/ui/estado";
import { faltanPorFirmar, type FirmaAcuerdo } from "@/lib/acuerdo-texto";
import { leerFirmasAcuerdo } from "@/lib/datos/acuerdo";
import { leerContrafirmante } from "@/lib/datos/mentor";
import { diaYHora, fecha } from "@/lib/utils";
import { horquillaDe } from "@/lib/entrada";
import type { Cambio } from "@/lib/anexo-cambios";
import { propuestaComentada, propuestaVigente, type VersionLeida } from "@/lib/anexo-versiones";
import { ESTADIOS, estadioYPrograma, estadiosPorEncima, type Estadio } from "@/lib/estadios";

/** Cómo se llama cada estado del Anexo, para quien lo lee */
export const ESTADOS_ANEXO: Record<string, string> = {
  borrador: "Borrador",
  propuesto: "Propuesto",
  comentado: "Comentado",
  aceptado: "Aceptado",
  firmado: "Firmado",
  cerrado: "Cerrado",
};

interface Firmante {
  nombre: string;
  calidad: "representante" | "personal";
}

interface AnexoLeido {
  id: string;
  status: string;
  firmantes: unknown;
  equity_pct: number | string | null;
  equity_fuera_motivo?: string | null;
  propuesto_at: string | null;
  aceptado_at: string | null;
}

interface Compania {
  id: string;
  slug: string;
  tramo: string;
  entry_state: string | null;
  situacion_societaria: string | null;
}

/**
 * El Anexo como propuesta de Acuerdo: lo que va debajo de sus cifras según
 * el estado y quién mira.
 *
 * · IWL, en borrador: proponérselo, con quién firma. Si ella no tiene
 *   cuenta, el motivo y el botón para creársela en su lugar.
 * · Propuesto o comentado: ella comenta y acepta; IWL responde y, si hay
 *   que cambiar algo, lo devuelve a borrador.
 * · Aceptado: en entrada, IWL firma el Acuerdo, que la pasa a incubación;
 *   en incubación, firma el Anexo renovado.
 */
export async function PropuestaAcuerdo({
  anexo,
  compania,
  esIwl,
  versiones,
  bloqueo,
  faltaHoja = null,
}: {
  anexo: AnexoLeido;
  compania: Compania;
  esIwl: boolean;
  /** Las copias de cada propuesta, de la más antigua a la más reciente */
  versiones: VersionLeida[];
  /** Por qué todavía no se puede proponer, si hay algo que lo impide */
  bloqueo?: string | null;
  /** Sin hoja de ruta no se propone (REVISION, 26 dic): qué hacer, y dónde */
  faltaHoja?: { texto: string; accion: string; href: string } | null;
}) {
  const supabase = await clienteServidor();
  const enEntrada = compania.tramo === "entrada";
  const propuesto = anexo.status === "propuesto" || anexo.status === "comentado";
  const aceptado = anexo.status === "aceptado";

  const borrador = esIwl && anexo.status === "borrador";
  const vigente = propuestaVigente(versiones, anexo.id);
  const conAcuerdo = Boolean(vigente?.copia.acuerdo);
  const [candidatura, fundadoras, horquillas, hito] = await Promise.all([
    borrador
      ? supabase.from("candidaturas").select("id, contacto_nombre, contacto_apellidos").eq("company_id", compania.id).maybeSingle()
      : Promise.resolve({ data: null }),
    // Sin una fundadora con cuenta no se propone: lo dice la base, y aquí se ofrece el remedio
    borrador
      ? supabase.from("company_members").select("id").eq("company_id", compania.id).eq("member_role", "fundadora")
      : Promise.resolve({ data: [] as { id: string }[] }),
    // La horquilla de su vía, como referencia al proponer
    borrador
      ? supabase.from("platform_settings").select("value").eq("key", "equity_horquilla").maybeSingle()
      : Promise.resolve({ data: null }),
    // Sin sociedad, la fecha prevista de constituirla: la pide proponer
    borrador
      ? supabase.from("milestones").select("due_date").eq("company_id", compania.id).eq("origin", "societario").maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const sinCuenta = !(fundadoras.data ?? []).length;
  const acceso = candidatura.data ? await leerAcceso(candidatura.data.id) : null;
  const esDireccion = borrador && (await personaActual())?.role === "admin_iwl";

  const firmantes = (Array.isArray(anexo.firmantes) ? anexo.firmantes : []) as Firmante[];

  return (
    <div className="flex flex-col gap-4 border-t border-filete px-4 py-4">
      {anexo.status !== "borrador" && anexo.status !== "firmado" && anexo.status !== "cerrado" ? (
        <p className="text-sm text-cuerpo">
          {aceptado
            ? `Propuesta de Acuerdo aceptada el ${fecha(anexo.aceptado_at)}. Falta firmarla.`
            : `Propuesta de Acuerdo del ${fecha(anexo.propuesto_at)}${(vigente?.numero ?? 1) > 1 ? `, la ${vigente!.numero}.ª` : ""}. Falta que ella la acepte.`}
        </p>
      ) : null}

      {vigente?.cambios && (propuesto || aceptado) ? <QueHaCambiado cambios={vigente.cambios} numero={vigente.numero!} /> : null}

      {anexo.equity_fuera_motivo && anexo.status !== "borrador" ? (
        <p className="text-sm text-secundario">
          <span className="text-metadato">El equity se sale de la horquilla de su estadio: </span>
          {anexo.equity_fuera_motivo}
        </p>
      ) : null}

      {firmantes.length && anexo.status !== "borrador" ? (
        <div>
          <Metadato>Firman el Acuerdo</Metadato>
          <ul className="mt-1 text-sm text-titular">
            {firmantes.map((f) => (
              <li key={`${f.calidad}-${f.nombre}`}>
                {f.nombre}
                <span className="text-metadato">
                  {f.calidad === "representante" ? " · en nombre de la sociedad" : " · a título personal"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <ComentariosAcuerdo annexId={anexo.id} slug={compania.slug} versiones={versiones} responde={esIwl} />

      {/*
        El acceso se queda puesto mientras es un borrador, y no solo mientras
        ella no tiene cuenta: crearla volvía falsa la condición y se llevaba
        el formulario con su mensaje. Tampoco se quita si ya eligió su
        contraseña: con una cuenta de antes, enlazarla pasa por las dos cosas
        a la vez y no quedaba ni la línea (REVISION, 28 dic).
      */}
      {borrador && (sinCuenta || acceso) ? (
        <div className="flex flex-col gap-3">
          {sinCuenta ? (
            <p className="text-sm text-cuerpo">
              Para proponerle el Acuerdo, ella tiene que tener cuenta: es donde lo lee, lo comenta y
              lo acepta.{" "}
              {candidatura.data
                ? "Todavía no la tiene."
                : "Esta compañía no viene del Embudo: dale de alta a la fundadora en Administración → Personas, con el papel «Equipo fundador»."}
            </p>
          ) : null}
          {acceso ? <LineaAcceso acceso={acceso} esDireccion={esDireccion} /> : null}
          {acceso?.candidaturaId && !acceso.cuenta?.contrasenaCambiada ? <EnviarAcceso id={acceso.candidaturaId} tieneCuenta={Boolean(acceso.cuenta)} /> : null}
        </div>
      ) : null}

      {borrador && bloqueo ? (
        <p className="es-atencion texto-estado text-sm" role="status">
          {bloqueo}
        </p>
      ) : null}

      {borrador && !bloqueo && faltaHoja && (fundadoras.data ?? []).length ? (
        <div className="flex flex-col items-start gap-2">
          <Boton type="button" disabled aria-describedby="falta-hoja">
            Proponerle el Acuerdo
          </Boton>
          <p id="falta-hoja" className="text-sm text-cuerpo" role="status">
            {faltaHoja.texto}{" "}
            <Link href={faltaHoja.href} className="enlace text-acento-texto">
              {faltaHoja.accion}
            </Link>
          </p>
        </div>
      ) : null}

      {borrador && !bloqueo && !faltaHoja && (fundadoras.data ?? []).length ? (
        <div className="-mx-4 -mb-4">
          <ProponerAnexo
            id={anexo.id}
            slug={compania.slug}
            situacion={(compania.situacion_societaria as Situacion | null) ?? null}
            fundadoras={nombreCompleto(candidatura.data?.contacto_nombre, candidatura.data?.contacto_apellidos)}
            horquilla={horquillaDe(horquillas.data?.value, compania.entry_state as Estadio | null)}
            estadio={compania.entry_state as Estadio | null}
            equity={anexo.equity_pct === null ? null : Number(anexo.equity_pct)}
            fechaHito={hito.data?.due_date ?? null}
          />
        </div>
      ) : null}

      {esIwl && (propuesto || aceptado) ? <VolverABorrador id={anexo.id} slug={compania.slug} aceptado={aceptado} /> : null}

      {esIwl && !enEntrada && aceptado ? <FirmarAnexoAceptado id={anexo.id} slug={compania.slug} /> : null}

      {esIwl && enEntrada && aceptado && conAcuerdo ? (
        <FirmasAcuerdo propuesta={vigente!} slug={compania.slug} />
      ) : null}

      {/* Con el texto en la plataforma, firmar fuera es la excepción: alguien sin cuenta, o ante notario */}
      {esIwl && enEntrada && aceptado ? (
        <div className="-mx-4 -mb-4">
          <FirmarAcuerdoCompania
            companyId={compania.id}
            slug={compania.slug}
            titulo={conAcuerdo ? "Se ha firmado fuera de la plataforma" : undefined}
          />
        </div>
      ) : null}
    </div>
  );
}

/** Quién ha firmado y quién falta. A IWL le toca cuando están todas */
async function FirmasAcuerdo({ propuesta, slug }: { propuesta: VersionLeida; slug: string }) {
  const [firmas, contrafirmante, persona] = await Promise.all([
    leerFirmasAcuerdo(propuesta.id),
    leerContrafirmante(),
    personaActual(),
  ]);
  const faltan = faltanPorFirmar(propuesta.copia.firmantes, firmas);
  return (
    <div className="flex flex-col gap-3">
      <ListaFirmas firmas={firmas} faltan={faltan} />
      {faltan.length ? (
        <p className="text-sm text-secundario">Cuando firme{faltan.length > 1 ? "n todas" : ""}, le toca a IWL.</p>
      ) : !contrafirmante ? (
        <p className="text-sm text-cuerpo" role="status">
          Falta decir quién contrafirma por IWL.{" "}
          <Link href="/admin/programa#acuerdo-mentor" className="enlace text-acento-texto">
            Elígelo en Programa
          </Link>
          .
        </p>
      ) : persona?.id === contrafirmante.profile_id ? (
        <ContrafirmarPropuesta
          version={propuesta.id}
          slug={slug}
          como={[contrafirmante.nombre, contrafirmante.cargo].filter(Boolean).join(", ")}
        />
      ) : (
        <p className="text-sm text-secundario">Falta la firma de IWL: la pone {contrafirmante.nombre}, desde su cuenta.</p>
      )}
    </div>
  );
}

/** Las firmas con su fecha, para las dos partes */
export function ListaFirmas({ firmas, faltan }: { firmas: FirmaAcuerdo[]; faltan: string[] }) {
  return (
    <ul className="flex flex-col gap-1.5 text-sm" aria-label="Firmas del Acuerdo">
      {firmas.map((f) => (
        <li key={f.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Estado valor="hecho" rotulo="Firmado" />
          <span className="text-titular">
            {f.nombre}
            {f.parte === "iwl" ? " · por IWL" : f.calidad === "representante" ? " · en nombre de la sociedad" : ""}
          </span>
          <span className="text-xs text-metadato">{diaYHora(f.firmado_at)}</span>
        </li>
      ))}
      {faltan.map((n) => (
        <li key={n} className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Estado valor="pendiente" rotulo="Falta su firma" />
          <span className="text-titular">{n}</span>
        </li>
      ))}
    </ul>
  );
}

/** Lo que cambió de la propuesta anterior a esta. Lo que no sale, sigue igual */
export function QueHaCambiado({ cambios, numero }: { cambios: Cambio[]; numero: number }) {
  return (
    <section aria-label="Qué ha cambiado" className="rounded-lg border border-filete bg-elevado px-4 py-3">
      <h3 className="text-sm font-semibold text-titular">Qué ha cambiado respecto a la {numero - 1}.ª propuesta</h3>
      {cambios.length === 0 ? (
        <p className="mt-1 text-sm text-secundario">Nada: las cifras, los hitos y quién firma son los mismos.</p>
      ) : (
        <>
          <ul className="mt-2 flex flex-col divide-y divide-filete">
            {cambios.map((c) => (
              <li key={c.campo} className="flex flex-col gap-0.5 py-2 text-sm [overflow-wrap:anywhere]">
                <span className="font-medium text-titular">{c.campo}</span>
                <span className="text-secundario">Antes: {c.antes}</span>
                <span className="text-titular">Ahora: {c.despues}</span>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-metadato">Lo que no sale aquí sigue igual.</p>
        </>
      )}
    </section>
  );
}

/** Los comentarios con su respuesta, y sobre qué propuesta se hizo cada uno */
export async function ComentariosAcuerdo({
  annexId,
  slug,
  versiones,
  responde,
}: {
  annexId: string;
  slug: string;
  versiones: VersionLeida[];
  responde: boolean;
}) {
  const supabase = await clienteServidor();
  const { data } = await supabase
    .from("anexo_comentarios")
    .select("id, texto, created_at, respuesta, respondido_at")
    .eq("annex_id", annexId)
    .order("created_at");
  const lista = (data ?? []).map((c) => ({ ...c, sobre: propuestaComentada(versiones, annexId, c.created_at) }));
  if (!lista.length) return null;
  const variasPropuestas = (propuestaVigente(versiones, annexId)?.numero ?? 1) > 1;
  return (
    <ul className="flex flex-col gap-3">
      {lista.map((c) => (
        <li key={c.id} className="flex flex-col gap-1.5 rounded-lg border border-filete px-4 py-3 text-sm">
          <p className="text-xs text-metadato">
            Comentario del {fecha(c.created_at)}
            {variasPropuestas && c.sobre ? `, sobre la ${c.sobre}.ª propuesta` : ""}
          </p>
          <p className="whitespace-pre-wrap text-titular [overflow-wrap:anywhere]">{c.texto}</p>
          {c.respuesta ? (
            <div className="border-l-2 border-filete pl-3">
              <p className="text-xs text-metadato">
                Respuesta de Inception Woman Lab{c.respondido_at ? ` el ${fecha(c.respondido_at)}` : ""}
              </p>
              <p className="whitespace-pre-wrap text-secundario [overflow-wrap:anywhere]">{c.respuesta}</p>
            </div>
          ) : responde ? (
            <ResponderComentarioAnexo id={c.id} slug={slug} />
          ) : (
            <p className="text-xs text-metadato">Sin responder todavía</p>
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * La última propuesta mientras IWL prepara otra (REVISION, 23 dic). El
 * borrador no se le enseña a ella, pero tampoco se queda sin nada: ve lo
 * último que se le propuso, en solo lectura, y lo que se ha hablado.
 */
export function PropuestaEnRevision({ propuesta, versiones, slug }: { propuesta: VersionLeida; versiones: VersionLeida[]; slug: string }) {
  return (
    <div className="flex flex-col gap-4 border-t border-filete px-4 py-4">
      <p className="text-sm text-cuerpo">
        Inception Woman Lab está preparando una propuesta nueva. Esta es la última, del {fecha(propuesta.created_at)}:
        ya no se puede aceptar ni comentar. Cuando llegue la nueva te avisamos por correo, y aquí verás qué ha cambiado.
      </p>
      {propuesta.cambios ? <QueHaCambiado cambios={propuesta.cambios} numero={propuesta.numero!} /> : null}
      <ComentariosAcuerdo annexId={propuesta.annex_id} slug={slug} versiones={versiones} responde={false} />
    </div>
  );
}

/**
 * El estadio, con su programa, el último cambio y su motivo, y cambiarlo
 * hacia arriba (solo dirección). El motivo sale del registro, que es donde
 * lo deja la base.
 */
export async function BloqueEstadio({
  compania,
  esAdmin,
}: {
  compania: Compania;
  esAdmin: boolean;
}) {
  const estadio = compania.entry_state as Estadio | null;
  /*
   * Una ficha antigua puede no tener estadio, y sin él no hay hoja de ruta
   * ni, por tanto, propuesta. Dirección lo fija aquí.
   */
  if (!estadio) {
    return (
      <div className="flex flex-col gap-2 border-t border-filete px-4 py-3">
        <p className="text-sm text-secundario">
          Sin estadio todavía. De él salen el programa, el plazo y la hoja de ruta.
        </p>
        {esAdmin ? (
          <div className="-mx-4 -mb-3">
            <CambiarEstadio companyId={compania.id} slug={compania.slug} opciones={estadiosPorEncima(null)} fijar />
          </div>
        ) : null}
      </div>
    );
  }
  const supabase = await clienteServidor();
  const { data: cambio } = await supabase
    .from("activity_log")
    .select("created_at, detail")
    .eq("company_id", compania.id)
    .eq("action", "cambio_estadio")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const detalle = cambio?.detail as { motivo?: string; de?: Estadio | null } | null;
  const motivo = detalle?.motivo;
  const porEncima = estadiosPorEncima(estadio);

  return (
    <div className="flex flex-col gap-2 border-t border-filete px-4 py-3">
      <p className="text-sm">
        <span className="text-metadato">Estadio </span>
        <span className="text-titular">{estadioYPrograma(estadio)}</span>
      </p>
      {cambio && motivo ? (
        <p className="text-sm text-secundario">
          {detalle?.de ? `Pasó de ${ESTADIOS[detalle.de]} a ${ESTADIOS[estadio]}` : `Pasó a ${ESTADIOS[estadio]}`} el{" "}
          {fecha(cambio.created_at)}: {motivo}
        </p>
      ) : null}
      {esAdmin && porEncima.length ? (
        <div className="-mx-4 -mb-3">
          <CambiarEstadio companyId={compania.id} slug={compania.slug} opciones={porEncima} />
        </div>
      ) : null}
    </div>
  );
}

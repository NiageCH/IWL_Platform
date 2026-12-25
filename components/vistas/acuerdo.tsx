import { clienteServidor } from "@/lib/supabase/servidor";
import { nombreCompleto } from "@/lib/etiquetas";
import {
  AceptarAnexo,
  ComentarAnexo,
  FirmarAnexoAceptado,
  FirmarAcuerdoCompania,
  CambiarEstadio,
  ProponerAnexo,
  ResponderComentarioAnexo,
  VolverABorrador,
} from "@/components/formularios/acuerdo";
import { EnviarAcceso } from "@/components/formularios/candidatura";
import { Metadato } from "@/components/ui/primitivas";
import type { Situacion } from "@/lib/societario";
import { fecha } from "@/lib/utils";
import { horquillaDe } from "@/lib/entrada";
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
  esFundadora,
  bloqueo,
}: {
  anexo: AnexoLeido;
  compania: Compania;
  esIwl: boolean;
  esFundadora: boolean;
  /** Por qué todavía no se puede proponer, si hay algo que lo impide */
  bloqueo?: string | null;
}) {
  const supabase = await clienteServidor();
  const enEntrada = compania.tramo === "entrada";
  const propuesto = anexo.status === "propuesto" || anexo.status === "comentado";
  const aceptado = anexo.status === "aceptado";

  const borrador = esIwl && anexo.status === "borrador";
  const [comentarios, candidatura, fundadoras, horquillas, hito] = await Promise.all([
    supabase
      .from("anexo_comentarios")
      .select("id, texto, created_at, respuesta, respondido_at")
      .eq("annex_id", anexo.id)
      .order("created_at"),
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

  const firmantes = (Array.isArray(anexo.firmantes) ? anexo.firmantes : []) as Firmante[];
  const lista = comentarios.data ?? [];

  return (
    <div className="flex flex-col gap-4 border-t border-filete px-4 py-4">
      {anexo.status !== "borrador" && anexo.status !== "firmado" && anexo.status !== "cerrado" ? (
        <p className="text-sm text-cuerpo">
          {aceptado
            ? `Propuesta de Acuerdo aceptada el ${fecha(anexo.aceptado_at)}. Falta firmarla.`
            : `Propuesta de Acuerdo del ${fecha(anexo.propuesto_at)}.${esFundadora ? " Léela, coméntala si algo no te encaja y acéptala cuando esté bien." : " Falta que ella la acepte."}`}
        </p>
      ) : null}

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

      {lista.length ? (
        <ul className="flex flex-col gap-3">
          {lista.map((c) => (
            <li key={c.id} className="flex flex-col gap-1.5 rounded-lg border border-filete px-4 py-3 text-sm">
              <p className="text-xs text-metadato">Comentario del {fecha(c.created_at)}</p>
              <p className="whitespace-pre-wrap text-titular [overflow-wrap:anywhere]">{c.texto}</p>
              {c.respuesta ? (
                <div className="border-l-2 border-filete pl-3">
                  <p className="text-xs text-metadato">
                    Respuesta de Inception Woman Lab{c.respondido_at ? ` el ${fecha(c.respondido_at)}` : ""}
                  </p>
                  <p className="whitespace-pre-wrap text-secundario [overflow-wrap:anywhere]">{c.respuesta}</p>
                </div>
              ) : esIwl ? (
                <ResponderComentarioAnexo id={c.id} slug={compania.slug} />
              ) : (
                <p className="text-xs text-metadato">Sin responder todavía</p>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {esFundadora && propuesto ? (
        <>
          <ComentarAnexo annexId={anexo.id} companyId={compania.id} slug={compania.slug} />
          <AceptarAnexo id={anexo.id} slug={compania.slug} />
        </>
      ) : null}

      {borrador && !(fundadoras.data ?? []).length ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-cuerpo">
            Para proponerle el Acuerdo, ella tiene que tener cuenta: es donde lo lee, lo comenta y
            lo acepta.{" "}
            {candidatura.data
              ? "Todavía no la tiene."
              : "Esta compañía no viene del Embudo: dale de alta a la fundadora en Administración → Personas, con el papel «Equipo fundador»."}
          </p>
          {candidatura.data ? <EnviarAcceso id={candidatura.data.id} tieneCuenta={false} /> : null}
        </div>
      ) : null}

      {borrador && bloqueo ? (
        <p className="es-atencion texto-estado text-sm" role="status">
          {bloqueo}
        </p>
      ) : null}

      {borrador && !bloqueo && (fundadoras.data ?? []).length ? (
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

      {esIwl && enEntrada && aceptado ? (
        <div className="-mx-4 -mb-4">
          <FirmarAcuerdoCompania
            companyId={compania.id}
            slug={compania.slug}
          />
        </div>
      ) : null}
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
  if (!estadio) return null;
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

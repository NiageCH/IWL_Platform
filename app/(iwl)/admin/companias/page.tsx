import { LogoCompania } from "@/components/formularios/logo";
import { firmarFotos, firmarLogos } from "@/lib/datos/logos";
import { Avatar, EnlaceLinkedin } from "@/components/ui/persona";
import Link from "next/link";
import { clienteServidor } from "@/lib/supabase/servidor";
import {
  FormularioCohorte,
  FormularioCompania,
} from "@/components/formularios/admin";
import {
  AnadirAlEquipo,
  ArchivarCompania,
  BorrarCompania,
  EditarCompania,
  type Asignable,
  type FichaCompania,
} from "@/components/formularios/companias";
import { QuitarAsignacion } from "@/components/formularios/admin";
import { EstadoEntrada } from "@/components/formularios/plantillas";
import { leerPlantillas } from "@/lib/datos/ruta";
import {
  Bloque,
  Etiqueta,
  Metadato,
  SinDatos,
  TituloBloque,
} from "@/components/ui/primitivas";
import {
  etapa as nombreEtapa,
  nombrePersona,
  papel,
  perfil as nombrePerfil,
} from "@/lib/etiquetas";
import { fecha, numero } from "@/lib/utils";

export const metadata = { title: "Compañías · Administración" };



interface Miembro {
  profile_id: string;
  full_name: string | null;
  last_name?: string | null;
  email: string | null;
  job_title: string | null;
  member_role: string;
  assigned_hours: number | null;
  imputadas: number | null;
  photo_path?: string | null;
  linkedin_url?: string | null;
}

export default async function AdminCompanias() {
  const supabase = await clienteServidor();

  const [companias, cohortes, plantillas, asignables, conAcuerdo] = await Promise.all([
    supabase.from("admin_companias").select("*").order("name"),
    supabase
      .from("cohorts")
      .select("id, name, start_date, end_date, investable_target")
      .order("name"),
    leerPlantillas(),
    supabase
      .from("personas_asignables")
      .select(
        "id, role, full_name, last_name, email, job_title, expertise, proyectos, horas_comprometidas",
      )
      .order("full_name"),
    supabase.rpc("mentores_con_acuerdo"),
  ]);

  // Un mentor sin su Acuerdo firmado por las dos partes no se puede asignar: ni sale
  const equipoDisponible: Asignable[] = (asignables.data ?? [])
    .filter((p) => p.role !== "mentor" || (conAcuerdo.data ?? []).includes(p.id!))
    .map((p) => ({
    id: p.id!,
    full_name: p.full_name,
    last_name: p.last_name,
    job_title: p.job_title,
    email: p.email,
    expertise: p.expertise ?? [],
    proyectos: Number(p.proyectos ?? 0),
    horas_comprometidas: Number(p.horas_comprometidas ?? 0),
  }));

  // Las cerradas viven en el Histórico (bloque 8): aquí, con «Restaurar» al lado, no
  const [{ data: cerradas }, { data: enPreseleccion }] = await Promise.all([
    supabase.from("companies").select("id").not("cierre", "is", null),
    supabase.from("companies").select("id").eq("tramo", "entrada"),
  ]);
  const idsCerradas = new Set((cerradas ?? []).map((c) => c.id));
  /*
   * Las preseleccionadas se administran aquí —su equipo, su mentora— pero
   * no son de la cartera hasta que firman (REVISION, 23 dic): no cuentan en
   * «en la cartera» y llevan su pastilla. Todavía no tienen etapa ni perfil
   * técnico: se deciden al firmar.
   */
  const idsPreseleccion = new Set((enPreseleccion ?? []).map((c) => c.id));
  const todas = (companias.data ?? []).filter((c) => !idsCerradas.has(c.id!));

  /*
   * Qué hay dentro de las que tienen trabajo registrado.
   *
   * Solo de esas: de las vacías no hay nada que enseñar, y pedirlo para
   * todas sería una consulta por compañía sin motivo. Sirve para que
   * borrar con histórico diga exactamente qué se destruye, en vez de
   * pedir una confirmación a ciegas.
   */
  const conActividad = todas.filter((c) => c.tiene_actividad);
  const contenidos = new Map<string, Record<string, number>>(
    await Promise.all(
      conActividad.map(async (c) => {
        const { data } = await supabase.rpc("contenido_compania", {
          target_company: c.id!,
        });
        return [c.id!, (data as Record<string, number>) ?? {}] as const;
      }),
    ),
  );
  const activas = todas.filter((c) => c.archived_at === null);
  const archivadas = todas.filter((c) => c.archived_at !== null);

  // Los logos, firmados de una vez: el bucket es privado
  const logos = await firmarLogos(
    (companias.data ?? []).map((c) => c.logo_path),
  );
  // Y las fotos de los equipos, también de una vez
  const fotos = await firmarFotos(
    (companias.data ?? []).flatMap((c) =>
      ((c.equipo ?? []) as unknown as Miembro[]).map((m) => m.photo_path),
    ),
  );

  const listaCohortes = (cohortes.data ?? []).map((c) => ({
    id: c.id,
    name: c.name,
  }));

  const ficha = (c: (typeof todas)[number]): FichaCompania => ({
    id: c.id!,
    name: c.name!,
    slug: c.slug!,
    sector: c.sector,
    one_liner: c.one_liner,
    stage: c.stage!,
    tech_profile: c.tech_profile!,
    cohort_id: c.cohort_id,
    website: c.website,
    founded_on: c.founded_on,
    female_leadership_pct: c.female_leadership_pct,
    entry_state: c.entry_state,
    situacion: {
      situacion_societaria: c.situacion_societaria,
      constitucion_prevista: c.constitucion_prevista,
      forma_juridica: c.forma_juridica,
      denominacion_social: c.denominacion_social,
      cif: c.cif,
    },
    archivada: c.archived_at !== null,
    tiene_actividad: c.tiene_actividad ?? true,
  });

  return (
    <div className="flex flex-col gap-6">
      <Bloque>
        <TituloBloque
          accion={
            <Metadato>
              {activas.filter((c) => !idsPreseleccion.has(c.id!)).length} en la cartera
              {activas.some((c) => idsPreseleccion.has(c.id!))
                ? ` · ${activas.filter((c) => idsPreseleccion.has(c.id!)).length} preseleccionadas`
                : ""}
            </Metadato>
          }
        >
          Compañías
        </TituloBloque>

        {activas.length === 0 ? (
          <SinDatos>Todavía no hay ninguna compañía dada de alta.</SinDatos>
        ) : (
          <ul className="divide-y divide-filete">
            {activas.map((c) => {
              const equipo = (c.equipo ?? []) as unknown as Miembro[];

              /* El ancla deja que «Editar la ficha», desde la propia
                 compañía, caiga directamente en su fila */
              return (
                <li
                  key={c.id}
                  id={c.slug ?? undefined}
                  className="scroll-mt-6 px-4 py-4"
                >
                  <div className="mb-3">
                    <LogoCompania
                      companyId={c.id!}
                      nombre={c.name!}
                      logo={logos.get(c.logo_path ?? "")}
                    />
                  </div>

                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    {/* Aquí el enlace no se estira: la ficha lleva dentro
                        formularios y otros enlaces, y una capa encima los
                        dejaría fuera de alcance */}
                    <Link
                      href={`/cartera/${c.slug}`}
                      className="enlace enlace-destacado text-sm font-medium text-titular"
                    >
                      {c.name}
                    </Link>
                    <Metadato>{c.sector ?? "Sin sector"}</Metadato>
                    <span className="flex-1" />
                    {idsPreseleccion.has(c.id!) ? (
                      <Etiqueta>Preseleccionada</Etiqueta>
                    ) : (
                      <>
                        <Etiqueta>{nombreEtapa(c.stage!)}</Etiqueta>
                        <Etiqueta>{nombrePerfil(c.tech_profile!)}</Etiqueta>
                      </>
                    )}
                  </div>

                  <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs">
                    <div className="flex gap-2">
                      <dt className="text-metadato">Entró en</dt>
                      <dd>
                        <EstadoEntrada id={c.id!} valor={c.entry_state} />
                      </dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="text-metadato">Cohorte</dt>
                      <dd className="text-cuerpo">{c.cohort_name ?? "Sin cohorte"}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="text-metadato">Hoja de ruta</dt>
                      <dd>
                        <Link
                          href={`/cartera/${c.slug}/ruta`}
                          className={
                            (c.etapas ?? 0) > 0
                              ? "enlace text-cuerpo"
                              : "enlace text-acento-texto"
                          }
                        >
                          {(c.etapas ?? 0) > 0
                            ? `${numero(c.etapas ?? 0, 0)} tramos`
                            : "Diseñarla"}
                        </Link>
                      </dd>
                    </div>
                  </dl>

                  {equipo.length > 0 ? (
                    <ul className="mt-2 divide-y divide-filete border-l-2 border-filete pl-3">
                      {equipo.map((m) => (
                        <li
                          key={`${m.profile_id}-${m.member_role}`}
                          className="flex flex-wrap items-center gap-x-3 gap-y-1 py-1.5"
                        >
                          <Avatar
                            nombre={nombrePersona(m)}
                            foto={fotos.get(m.photo_path ?? "")}
                            tamano="xs"
                          />
                          <span className="text-sm text-cuerpo">
                            {nombrePersona(m)}
                          </span>
                          <EnlaceLinkedin url={m.linkedin_url} nombre={nombrePersona(m)} className="-ml-2" />
                          <Etiqueta>
                            {papel(m.member_role)}
                          </Etiqueta>
                          {m.job_title ? <Metadato>{m.job_title}</Metadato> : null}
                          {m.assigned_hours !== null ? (
                            <span className="cifra text-xs text-metadato">
                              {numero(m.imputadas ?? 0, 1)} de{" "}
                              {numero(m.assigned_hours, 0)} h
                            </span>
                          ) : null}
                          <span className="flex-1" />
                          <QuitarAsignacion
                            profileId={m.profile_id}
                            companyId={c.id!}
                            memberRole={m.member_role}
                          />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-metadato">
                      Sin nadie asignado. Nadie de IWL la lleva y su equipo
                      fundador no puede entrar.
                    </p>
                  )}

                  <div className="-mx-4 mt-2">
                    <AnadirAlEquipo companyId={c.id!} personas={equipoDisponible} />
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-4">
                    <EditarCompania
                      compania={ficha(c)}
                      cohortes={listaCohortes}
                    />
                    <ArchivarCompania compania={ficha(c)} />
                    <BorrarCompania
                      compania={ficha(c)}
                      contenido={contenidos.get(c.id!)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <FormularioCompania
          cohortes={listaCohortes}
          plantillas={plantillas.map((p) => ({
            id: p.id,
            nombre: p.nombre,
            estadoEntrada: p.estadoEntrada,
            etapas: p.etapas.length,
            hitos: p.etapas.reduce((t, e) => t + e.hitos.length, 0),
          }))}
        />
      </Bloque>

      {archivadas.length > 0 ? (
        <Bloque>
          <TituloBloque accion={<Metadato>{archivadas.length} fuera del programa</Metadato>}>
            Archivadas
          </TituloBloque>
          <p className="border-b border-filete px-4 py-3 text-xs text-secundario">
            Su equipo fundador ya no las ve. IWL sí, porque el histórico de una
            compañía que pasó por el programa es lo que justifica la
            participación acordada.
          </p>
          <ul className="divide-y divide-filete">
            {archivadas.map((c) => (
              <li key={c.id} className="flex flex-wrap items-baseline gap-3 px-4 py-3">
                <Link
                  href={`/cartera/${c.slug}`}
                  className="enlace text-sm text-titular"
                >
                  {c.name}
                </Link>
                <Metadato>
                  Archivada el {fecha(c.archived_at)}
                  {c.archive_reason ? ` · ${c.archive_reason}` : ""}
                </Metadato>
                <span className="flex-1" />
                <ArchivarCompania compania={ficha(c)} />
                <BorrarCompania
                      compania={ficha(c)}
                      contenido={contenidos.get(c.id!)}
                    />
              </li>
            ))}
          </ul>
        </Bloque>
      ) : null}

      <Bloque>
        <TituloBloque accion={<Metadato>Objetivo interno de cada una</Metadato>}>
          Cohortes
        </TituloBloque>

        {(cohortes.data ?? []).length === 0 ? (
          <SinDatos>No hay cohortes creadas.</SinDatos>
        ) : (
          <ul className="divide-y divide-filete">
            {(cohortes.data ?? []).map((c) => (
              <li key={c.id} className="flex flex-wrap items-baseline gap-3 px-4 py-3">
                <span className="text-sm font-medium text-titular">{c.name}</span>
                <Metadato>
                  {fecha(c.start_date)} — {fecha(c.end_date)}
                </Metadato>
                <span className="flex-1" />
                {c.investable_target ? (
                  <Etiqueta>
                    Objetivo: {numero(c.investable_target, 0)} invertibles
                  </Etiqueta>
                ) : (
                  <Metadato>Sin objetivo fijado</Metadato>
                )}
              </li>
            ))}
          </ul>
        )}

        <FormularioCohorte />
      </Bloque>
    </div>
  );
}

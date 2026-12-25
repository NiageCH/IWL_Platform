import { FranjaAviso } from "@/components/vistas/franja-aviso";
import Link from "next/link";
import { nombreCompleto } from "@/lib/etiquetas";
import { notFound, redirect } from "next/navigation";
import { personaActual, clienteServidor } from "@/lib/supabase/servidor";
import { capacidades } from "@/lib/permisos";
import { leerCandidatura, leerFiltro } from "@/lib/datos/candidaturas";
import { ChipCompania } from "@/components/chip-compania";
import { DistintivoDemo } from "@/components/ui/distintivo-demo";
import { direccionBase } from "@/lib/direccion";
import { leerAltaCandidatura } from "@/lib/datos/onboarding";
import { BloqueAlta } from "@/components/vistas/alta";
import { BloqueNda } from "@/components/vistas/nda";
import { AperturaEnlace, BloqueReuniones } from "@/components/vistas/reuniones";
import { leerReuniones } from "@/lib/datos/reuniones";
import { BloqueComite } from "@/components/vistas/comite";
import { BloqueCorreos } from "@/components/vistas/correos";
import { leerCorreos } from "@/lib/datos/correos";
import { leerActas, leerComiteDefecto, leerMentores, leerPersonasIwl } from "@/lib/datos/comite";
import { ESTADIOS, type Estadio } from "@/lib/estadios";
import { leerNda } from "@/lib/datos/nda";
import { ExpedienteCandidata } from "@/components/vistas/expediente-candidata";
import {
  Bloque,
  Metadato,
  SinDatos,
  TituloBloque,
} from "@/components/ui/primitivas";
import {
  AccesoCandidata,
  SituacionCandidatura,
  AcuerdoCandidatura,
  AnotarEvento,
  CorregirPaso,
  DescartarCandidatura,
  EditarCandidatura,
  EnlacesCandidatura,
  FirmarAcuerdo,
  ReabrirCandidatura,
} from "@/components/formularios/candidatura";
import { PASOS_ABIERTOS, avanceDe, conCompania, nombrePaso, paso, tonoPaso } from "@/lib/embudo";
import { AlAbrir } from "@/components/formularios/al-abrir";
import { cn, equity, fecha, hora } from "@/lib/utils";
import { AbrirNda } from "@/components/formularios/abrir-nda";
import { AdjuntosCandidatura, type Adjunto } from "@/components/vistas/adjuntos-candidatura";
import { BloqueFiltro } from "@/components/vistas/filtro";
import { DecidirFiltro, ResponderRecomendacion } from "@/components/formularios/filtro";

const ESTADOS_ENTRADA: Record<string, string> = ESTADIOS;

const TIPOS_EVENTO: Record<string, string> = {
  cambio_estado: "Cambio de paso",
  reunion: "Reunión",
  comite: "Comité",
  nota: "Nota",
  documento: "Documento abierto",
};

export default async function FichaCandidatura({
  params,
  searchParams,
}: PageProps<"/embudo/[id]">) {
  const persona = await personaActual();
  if (!persona) redirect("/entrar");
  if (!capacidades(persona.role).verEmbudo) redirect("/");

  const { id } = await params;
  const { aviso } = await searchParams;
  const datos = await leerCandidatura(id);
  if (!datos) notFound();

  const { candidatura: c, enlaces, eventos, peticiones, documentos, avance } =
    datos;
  const estado = c.estado ?? "presentada";

  const supabase = await clienteServidor();
  const [plantillas, alta, nda, reuniones, actas, personasIwl, comiteDefecto, correos, filtro, mentores] = await Promise.all([
    supabase.from("roadmap_templates").select("id, name").order("name"),
    leerAltaCandidatura(id),
    leerNda(id),
    leerReuniones(id),
    leerActas(id),
    leerPersonasIwl(),
    leerComiteDefecto(),
    leerCorreos({ candidaturaId: id }),
    leerFiltro(id),
    leerMentores(),
  ]);

  /*
   * Lo que ha adjuntado ella (REVISION, 23 dic): lo que subió sin cuenta al
   * presentarse, que no lleva autor, o con su cuenta. El NDA y las actas
   * los genera la plataforma y tienen su bloque.
   */
  const { data: suya } = await supabase.from("candidaturas").select("prueba_documento_id, descartada_at").eq("id", id).maybeSingle();
  const generados = new Set(
    [nda.firma?.documento_id, ...actas.map((a) => a.documento?.id)].filter((x): x is string => Boolean(x)),
  );
  const titulos = new Map(peticiones.map((p) => [p.id, p.titulo]));
  const adjuntos: Adjunto[] = documentos
    .filter((d) => !generados.has(d.id) && (d.created_by === null || d.created_by === c.profile_id))
    .map((d) => ({
      id: d.id,
      nombre: d.nombre.replace(/^Prueba del estadio · /, ""),
      mime: d.mime,
      bytes: d.bytes,
      created_at: d.created_at,
      para:
        d.id === suya?.prueba_documento_id
          ? "Prueba del estadio"
          : d.peticion_id
            ? `Para «${titulos.get(d.peticion_id) ?? "lo que se le pidió"}»`
            : d.reunion_id
              ? "Para una reunión"
              : "Adjunto",
    }));

  /*
   * Qué comité toca (REVISION, 23 dic): sin ficha, el de preselección;
   * preseleccionada, el de selección, con lo que falta hoy y los miembros
   * de su preselección marcados. Con un acta de selección en marcha, o ya
   * con «entra», no se abre otra: se firma la que hay.
   */
  const conFicha = Boolean(c.company_id);
  let seleccion: { pendientes: number; diagnostico: boolean; marcados: string[] } | null = null;
  if (conFicha && estado === "preseleccionada") {
    const [{ data: faltan }, { data: co }] = await Promise.all([
      supabase.rpc("pendientes_seleccion", { p_company: c.company_id! }),
      supabase.from("companies").select("entry_state").eq("id", c.company_id!).maybeSingle(),
    ]);
    const preseleccion = actas.find((a) => a.tipo === "preseleccion" && a.decision === "preseleccionada" && a.cerradaAt);
    seleccion = {
      pendientes: typeof faltan === "number" ? faltan : 0,
      diagnostico: co?.entry_state === "idea",
      marcados: preseleccion ? preseleccion.firmas.map((f) => f.profileId) : [],
    };
  }
  const comiteAbierto = conFicha ? seleccion !== null : estado !== "firmada" && estado !== "descartada";

  const indice = PASOS_ABIERTOS.findIndex((p) => p.codigo === estado);

  const comoAvanza = avanceDe(estado);
  // El mensaje de este descarte ya salió, o está en «Correos» para reintentarlo
  const descartadaAt = suya?.descartada_at ?? null;
  const mensajeApuntado = correos.some(
    (m) => m.evento === "descarte" && (!descartadaAt || new Date(m.created_at) >= new Date(descartadaAt)),
  );

  const base = direccionBase();

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10 lg:px-10">
      {/* La que no ha pasado el filtro no empieza a revisarse: primero se decide el filtro */}
      {estado === "presentada" && (!filtro || filtro.filtro === "pasa") ? <AlAbrir id={id} /> : null}
      <FranjaAviso aviso={aviso} contexto={{ candidaturaId: id }} />
      <Link href="/embudo" className="enlace text-sm text-metadato">
        ← Embudo
      </Link>

      <header className="mt-4 mb-8 flex flex-wrap items-start gap-4">
        <ChipCompania nombre={c.nombre ?? ""} tamano="md" />
        <div className="min-w-0 flex-1">
          {/* Un nombre de una sola palabra larga se parte antes que salirse */}
          <h1 className="titular-marca text-3xl text-titular [overflow-wrap:anywhere]">{c.nombre}</h1>
          <p className="mt-1 text-sm text-secundario">
            {c.one_liner ?? "Sin descripción todavía."}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={cn("pastilla", tonoPaso(estado))}>
              {nombrePaso(estado)}
            </span>
            {c.is_demo ? <DistintivoDemo que="candidatura" /> : null}
            {c.sector ? <span className="pastilla">{c.sector}</span> : null}
            {/* El NDA es un dato, no un paso: sin él no hay candidatura (REVISION, 23 dic) */}
            {nda.firma?.firmado_at ? (
              <span className="inline-flex items-center gap-2 text-xs text-metadato">
                <a href="#nda" className="enlace">
                  NDA aceptado el {fecha(nda.firma.firmado_at)}
                </a>
                {nda.firma.documento_id || nda.firma.evidencia_url ? <AbrirNda candidaturaId={c.id!} rotulo="PDF" /> : null}
              </span>
            ) : (
              <span className="text-xs text-metadato">Sin NDA en la plataforma</span>
            )}
            {c.cohorte ? <span className="pastilla">{c.cohorte}</span> : null}
            {c.website ? (
              <a
                href={c.website}
                target="_blank"
                rel="noreferrer noopener"
                className="enlace text-xs text-acento-texto"
              >
                {c.website}
              </a>
            ) : null}
          </div>
        </div>
      </header>

      {/* El filtro de entrada, si pasó por él (REVISION, 22 nov) */}
      {filtro ? (
        <BloqueFiltro
          d={filtro}
          yo={persona.id}
          esDireccion={persona.role === "admin_iwl"}
          acciones={{
            decidir: (desde) => <DecidirFiltro candidaturaId={id} desde={desde} />,
            responder: <ResponderRecomendacion candidaturaId={id} />,
          }}
        />
      ) : null}

      {/* Dónde está, en el recorrido entero */}
      {estado !== "descartada" && estado !== "firmada" ? (
        <Bloque id="pasos" className="mb-6 scroll-mt-48">
          <TituloBloque
            accion={<Metadato>{paso(estado).siguiente}</Metadato>}
          >
            Por dónde va
          </TituloBloque>
          {indice === -1 ? (
            <p className="px-5 pt-4 text-sm text-cuerpo">
              Está en «{nombrePaso(estado)}», que no es un paso del recorrido. {paso(estado).descripcion}
            </p>
          ) : null}
          <ol className="flex flex-wrap gap-1 px-5 py-4">
            {PASOS_ABIERTOS.map((p, i) => (
              <li
                key={p.codigo}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs",
                  i < indice && "text-metadato line-through",
                  i === indice &&
                    "bg-acento-solido font-semibold text-white",
                  i > indice && "text-secundario",
                )}
              >
                {p.nombre}
              </li>
            ))}
          </ol>
          {comoAvanza ? (
            <div className="flex flex-wrap items-center gap-3 border-t border-filete px-5 py-4 text-sm text-cuerpo">
              <span className="min-w-0 flex-1">{comoAvanza.texto}</span>
              {comoAvanza.ancla ? (
                <a href={`#${comoAvanza.ancla}`} className="accion text-xs text-acento-texto">
                  {comoAvanza.verbo}
                </a>
              ) : null}
            </div>
          ) : null}
          {persona.role === "admin_iwl" && !conCompania(estado) && !conFicha && estado !== "borrador" ? (
            <CorregirPaso id={c.id!} estado={estado} />
          ) : null}
        </Bloque>
      ) : null}

      {estado === "descartada" ? (
        <Bloque className="mb-6">
          <TituloBloque
            accion={
              <Metadato>
                {c.descartada_desde
                  ? `Se cayó en ${nombrePaso(c.descartada_desde).toLowerCase()}`
                  : ""}
              </Metadato>
            }
          >
            Descartada
          </TituloBloque>
          <div className="px-5 py-4">
            <p className="text-sm text-cuerpo">{c.descartada_motivo}</p>
            <div className="mt-4">
              <ReabrirCandidatura id={c.id!} />
            </div>
          </div>
        </Bloque>
      ) : null}

      {estado !== "firmada" && c.company_slug ? (
        <Bloque className="mb-6">
          <TituloBloque accion={<Metadato>Desde el acta de preselección</Metadato>}>
            Preseleccionada
          </TituloBloque>
          <div className="px-5 py-4 text-sm text-cuerpo">
            Tiene su ficha, con su due diligence y su hoja de ruta, pero no es compañía de la
            cohorte hasta que firme el Acuerdo. Su situación societaria, el comité de selección,
            el Acuerdo y «Descartar» se llevan desde ahí.{" "}
            <Link href={`/cartera/${c.company_slug}`} className="enlace text-acento-texto">
              Ver su ficha
            </Link>
          </div>
        </Bloque>
      ) : null}

      {estado === "firmada" && c.company_slug ? (
        <Bloque className="mb-6">
          <TituloBloque accion={<Metadato>Ya es compañía</Metadato>}>
            Firmada
          </TituloBloque>
          <div className="px-5 py-4 text-sm text-cuerpo">
            Firmó el {c.acuerdo_firmado_on}
            {c.equity_pct !== null
              ? `, con un ${equity(c.equity_pct)} de equity`
              : ""}
            .{" "}
            <Link
              href={`/cartera/${c.company_slug}`}
              className="enlace text-acento-texto"
            >
              Ver su ficha en la cartera
            </Link>
          </div>
        </Bloque>
      ) : null}

      {/*
        Las columnas con `minmax(0, …)` y las celdas con `min-w-0`.

        Con `fr` a secas, una columna nunca es más estrecha que su contenido
        más ancho sin cortes. Un enlace largo en «Lo que ha mandado» la
        estiraba hasta 873 px y empujaba «Con quién se habla» fuera de la
        pantalla: se veía vacío y los datos estaban. Así, lo que no cabe se
        corta con sus puntos suspensivos, que es lo que pide el `truncate`.
      */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <BloqueReuniones
            reuniones={reuniones}
            candidaturaId={c.id!}
            contacto={nombreCompleto(c.contacto_nombre, c.contacto_apellidos)}
            personas={personasIwl}
            abierta={estado !== "firmada" && estado !== "descartada"}
          />

          <BloqueComite
            actas={actas}
            candidaturaId={c.id!}
            yo={persona.id}
            personas={personasIwl}
            porDefecto={comiteDefecto}
            estadioPropuesto={(c.estado_declarado ?? c.estado_verificado) as Estadio | null}
            contacto={c.contacto_nombre ?? ""}
            correo={c.contacto_email}
            startup={c.nombre ?? ""}
            abierta={comiteAbierto}
            esDireccion={persona.role === "admin_iwl"}
            mentores={mentores}
            seleccion={seleccion}
            mensajeApuntado={mensajeApuntado}
          />

          <AdjuntosCandidatura adjuntos={adjuntos} />

          <Bloque>
            <TituloBloque accion={<Metadato>{enlaces.length}</Metadato>}>
              Lo que ha mandado
            </TituloBloque>
            <div className="px-5 py-4">
              <EnlacesCandidatura
                candidaturaId={c.id!}
                enlaces={enlaces.map((e) => ({
                  id: e.id,
                  titulo: e.titulo,
                  url: e.url,
                  tipo: e.tipo,
                }))}
              />
            </div>
          </Bloque>

          {/*
            El expediente del due diligence de antes.

            Desde el 10 nov ya no se pide nada a la candidatura: su due
            diligence es el checklist de la compañía, que nace con el NDA.
            Las que tenían lista la conservan, y solo a ellas se les enseña.
          */}
          {peticiones.length ? (
          <Bloque>
            <TituloBloque
              accion={
                <Metadato>
                  {avance
                    ? `${avance.cumplidas} de ${avance.total} obligatorios`
                    : "De antes del NDA en la plataforma"}
                </Metadato>
              }
            >
              Documentación del due diligence
            </TituloBloque>
            <ExpedienteCandidata
              candidaturaId={c.id!}
              peticiones={peticiones}
              documentos={documentos}
              avance={avance}
            />
          </Bloque>
          ) : null}

          <Bloque>
            <TituloBloque accion={<Metadato>Lo más reciente arriba</Metadato>}>
              Qué ha pasado
            </TituloBloque>

            {eventos.length === 0 ? (
              <SinDatos>
                Nada anotado todavía. Las reuniones y el informe de comité van
                aquí.
              </SinDatos>
            ) : (
              <ul className="divide-y divide-filete">
                {eventos.map((e) => (
                  <li key={e.id} className="px-5 py-3">
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <span className="pastilla">
                        {TIPOS_EVENTO[e.tipo] ?? e.tipo}
                      </span>
                      <span className="cifra text-xs text-metadato">
                        {e.tipo === "documento" ? `${fecha(e.created_at)}, ${hora(e.created_at)}` : e.ocurrido_on}
                      </span>
                      {e.tipo === "cambio_estado" ? (
                        // Con su porqué (REVISION, 25 dic). Los de antes no lo llevan
                        <span className="text-sm font-medium text-titular">
                          Pasó a {e.hasta ? nombrePaso(e.hasta) : "otro paso"}
                          {e.titulo ? `: ${e.titulo}` : ""}
                        </span>
                      ) : e.titulo ? (
                        <span className="text-sm font-medium text-titular">
                          {e.titulo}
                        </span>
                      ) : null}
                    </div>
                    {e.detalle ? (
                      <p className="mt-1 whitespace-pre-wrap text-sm text-secundario">
                        {e.detalle}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}

            <div className="border-t border-filete">
              <AnotarEvento candidaturaId={c.id!} />
            </div>
          </Bloque>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Bloque>
            <TituloBloque>Con quién se habla</TituloBloque>
            <dl className="flex flex-col gap-2 px-5 py-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-metadato">Nombre</dt>
                <dd className="min-w-0 text-right text-cuerpo [overflow-wrap:anywhere]">
                  {nombreCompleto(c.contacto_nombre, c.contacto_apellidos)}
                  {c.contacto_apellidos ? null : <span className="text-metadato"> (sin apellidos)</span>}
                  {c.contacto_cargo ? ` · ${c.contacto_cargo}` : ""}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-metadato">Correo</dt>
                <dd className="min-w-0 text-right [overflow-wrap:anywhere]">
                  <a
                    href={`mailto:${c.contacto_email}`}
                    className="enlace text-cuerpo"
                  >
                    {c.contacto_email}
                  </a>
                </dd>
              </div>
              {c.contacto_telefono ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-metadato">Teléfono</dt>
                  <dd className="min-w-0 text-right text-cuerpo [overflow-wrap:anywhere]">
                    {c.contacto_telefono}
                  </dd>
                </div>
              ) : null}
              {c.pais ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-metadato">País</dt>
                  <dd className="min-w-0 text-right text-cuerpo [overflow-wrap:anywhere]">{c.pais}</dd>
                </div>
              ) : null}
              {c.origen ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-metadato">Cómo llegó</dt>
                  <dd className="min-w-0 text-right text-cuerpo [overflow-wrap:anywhere]">{c.origen}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-3">
                <dt className="text-metadato">Dice estar en</dt>
                <dd className="min-w-0 text-right text-cuerpo [overflow-wrap:anywhere]">
                  {c.estado_declarado
                    ? ESTADOS_ENTRADA[c.estado_declarado]
                    : "Sin decir"}
                </dd>
              </div>
              {c.equipo_personas !== null ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-metadato">Equipo</dt>
                  <dd className="min-w-0 text-right text-cuerpo [overflow-wrap:anywhere]">
                    {c.equipo_personas} personas
                  </dd>
                </div>
              ) : null}
            </dl>

            {/*
              Corregir lo que esté mal.
              
              La acción existía y no tenía botón: una startup con el nombre
              mal escrito o el correo equivocado se quedaba así hasta
              firmar.
            */}
            {estado !== "firmada" ? (
              <div className="px-5 pb-4">
                <EditarCandidatura
                  candidatura={{
                    id: c.id!,
                    nombre: c.nombre!,
                    sector: c.sector,
                    one_liner: c.one_liner,
                    website: c.website,
                    pais: c.pais,
                    contacto_nombre: c.contacto_nombre,
                    contacto_apellidos: c.contacto_apellidos,
                    contacto_email: c.contacto_email,
                    contacto_telefono: c.contacto_telefono,
                    contacto_cargo: c.contacto_cargo,
                    estado_declarado: c.estado_declarado,
                    equipo_personas: c.equipo_personas,
                    liderazgo_femenino_pct: c.liderazgo_femenino_pct,
                    origen: c.origen,
                    notas: c.notas,
                  }}
                />
              </div>
            ) : null}
          </Bloque>

          <Bloque id="acceso" className="scroll-mt-48">
            <TituloBloque
              accion={
                <Metadato>
                  {c.profile_id ? "Con cuenta" : "Con enlace privado"}
                </Metadato>
              }
            >
              Qué ve ella
            </TituloBloque>
            {!c.profile_id ? (
              <div className="px-5 pt-3">
                <AperturaEnlace abierto={c.enlace_abierto_at} visto={c.enlace_visto_at} />
              </div>
            ) : null}
            <AccesoCandidata
              id={c.id!}
              token={c.token}
              tieneCuenta={Boolean(c.profile_id)}
              correo={c.contacto_email ?? ""}
              base={base}
              estado={estado}
              problemaNda={nda.firma ? null : nda.problema}
              yaEntro={Boolean(alta.pasos.find((p) => p.clave === "contrasena")?.fecha)}
              conFicha={conFicha}
            />
          </Bloque>

          {/*
            Dónde se ha quedado la candidata: si entró, si cambió la
            contraseña, si firmó. Sin cuenta, la línea dice que el siguiente
            paso es darle una, y nadie está parado.
          */}
          <BloqueAlta altas={[alta]} candidaturaId={c.id!} direccion={base} />

          <BloqueCorreos correos={correos} />

          <BloqueNda
            candidaturaId={c.id!}
            nda={nda}
            esDireccion={persona.role === "admin_iwl"}
            sinApellidos={!persona.last_name?.trim()}
          />

          <Bloque>
            <TituloBloque accion={<Metadato>NDA, estado y equity</Metadato>}>
              El acuerdo
            </TituloBloque>
            <div className="px-5 py-4">
              <AcuerdoCandidatura
                id={c.id!}
                nda={c.nda_firmado_on}
                propuesto={c.acuerdo_propuesto_on}
                verificado={c.estado_verificado}
                equity={c.equity_pct}
                aportacion={c.aportacion_propuesta}
              />
            </div>
          </Bloque>

          {/*
            Desde dónde parte. Mejor decirlo antes del NDA: lo que se le
            pide del due diligence depende de que haya sociedad. Firmada,
            la situación es de la compañía y se cambia en su ficha.
          */}
          {estado !== "firmada" && !c.company_slug ? (
            <Bloque>
              <TituloBloque accion={<Metadato>Desde dónde parte</Metadato>}>
                Situación societaria
              </TituloBloque>
              <SituacionCandidatura
                id={c.id!}
                inicial={{
                  situacion_societaria: c.situacion_societaria,
                  constitucion_prevista: c.constitucion_prevista,
                  forma_juridica: c.forma_juridica,
                  denominacion_social: c.denominacion_social,
                  cif: c.cif,
                }}
              />
            </Bloque>
          ) : null}

          {/*
            Firmar desde aquí queda para las del proceso anterior sin
            ficha: preseleccionadas o con el NDA enviado. Las demás pasan
            por los dos comités, y lo dice la base (`firmar_candidatura`).
          */}
          {!c.company_slug && ["preseleccionada", "nda", "entrada"].includes(estado) ? (
            <Bloque>
              <FirmarAcuerdo
                id={c.id!}
                nombre={c.nombre ?? ""}
                plantillas={plantillas.data ?? []}
                situacion={{
                  situacion_societaria: c.situacion_societaria,
                  constitucion_prevista: c.constitucion_prevista,
                  forma_juridica: c.forma_juridica,
                  denominacion_social: c.denominacion_social,
                  cif: c.cif,
                }}
                fundadoras={nombreCompleto(c.contacto_nombre, c.contacto_apellidos)}
              />
              <DescartarCandidatura id={c.id!} contacto={c.contacto_nombre ?? ""} startup={c.nombre ?? ""} />
            </Bloque>
          ) : !c.company_slug && estado !== "firmada" && estado !== "descartada" ? (
            <Bloque id="descartar" className="scroll-mt-48">
              <DescartarCandidatura id={c.id!} contacto={c.contacto_nombre ?? ""} startup={c.nombre ?? ""} />
            </Bloque>
          ) : null}
        </div>
      </div>
    </main>
  );
}

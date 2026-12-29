import Link from "next/link";
import { redirect } from "next/navigation";
import { BarraSuperior } from "@/components/barra-superior";
import { FirmarDocumentoMentor } from "@/components/formularios/mentor";
import { MiFoto } from "@/components/formularios/foto";
import { Marco } from "@/components/marco";
import { Bloque, TituloBloque } from "@/components/ui/primitivas";
import { DocumentosMentor, PasosMentor } from "@/components/vistas/mentor";
import { CORREO_DUDAS_NDA } from "@/lib/contacto";
import { firmarFotos } from "@/lib/datos/logos";
import { leerMiSituacionMentor, leerPlantillaMentor } from "@/lib/datos/mentor";
import { problemaMentorParaEnviar } from "@/lib/mentor-texto";
import { lugarDelNda } from "@/lib/nda-servidor";
import { clienteServidor, personaActual } from "@/lib/supabase/servidor";
import { fecha } from "@/lib/utils";

export const metadata = { title: "Tu Acuerdo de colaboración · Plataforma IWL" };

/**
 * Lo único que ve un mentor hasta que su Acuerdo está firmado por las dos
 * partes (REVISION, 28 dic): completar sus datos, leerlo y firmarlo; y
 * después, que falta IWL. Sin menú, porque no hay a dónde ir.
 */
export default async function TuAcuerdo() {
  const persona = await personaActual();
  if (!persona) redirect("/entrar?siguiente=/tu-acuerdo");
  const situacion = await leerMiSituacionMentor();
  if (!situacion) redirect("/");
  // Firmado por los dos, vive en Mi cuenta
  if (situacion.acuerdo) redirect("/perfil#documentos");

  const [plantilla, lugar, { data: perfil }] = await Promise.all([
    leerPlantillaMentor(),
    lugarDelNda(),
    (await clienteServidor()).from("profiles").select("created_at, linkedin_url").eq("id", persona.id).single(),
  ]);
  const foto = persona.photo_path ? (await firmarFotos([persona.photo_path])).get(persona.photo_path) : null;
  const lista = plantilla && !problemaMentorParaEnviar(plantilla.texto) ? plantilla : null;
  const { pendiente, margen } = situacion;

  const formulario = lista ? (
    <FirmarDocumentoMentor
      tipo="acuerdo"
      plantilla={lista}
      lugar={lugar}
      correo={persona.email ?? ""}
      nombre={persona.full_name ?? ""}
      apellidos={persona.last_name ?? ""}
      perfil={pendiente?.datos ?? { perfil_publico: perfil?.linkedin_url ?? "" }}
    />
  ) : null;

  return (
    <Marco tema="claro">
      <BarraSuperior sinMenu />
      <main className="mx-auto w-full max-w-3xl px-6 py-8">
        <div className="relative mb-6 pl-4">
          <span className="filete-acento absolute inset-y-0 left-0 w-0.5 rounded-full" />
          <h1 className="titular-marca text-xl text-titular">Tu Acuerdo de colaboración con IWL</h1>
          <p className="mt-2 text-sm text-secundario">
            {pendiente
              ? "Ya lo has firmado. Falta la firma de IWL: te avisamos por correo cuando esté."
              : "Es lo primero: completa tus datos, léelo y fírmalo. Cuando lo firme también IWL, verás los proyectos que se te asignen."}
          </p>
        </div>

        {situacion.acceso && margen ? (
          <Bloque className="mb-6">
            <div className="flex flex-wrap items-center gap-3 px-4 py-3">
              <p className="min-w-0 flex-1 text-sm text-secundario">
                {margen.hasta
                  ? `Tus compañías siguen abiertas hasta el ${fecha(margen.hasta)}.`
                  : "Tus compañías siguen abiertas."}
              </p>
              <Link href="/cartera" className="accion text-xs text-titular">
                Ir a mis compañías
              </Link>
            </div>
          </Bloque>
        ) : null}

        <Bloque className="mb-6">
          <TituloBloque>Cómo va</TituloBloque>
          <div className="px-4 py-4">
            <PasosMentor situacion={situacion} creada={perfil?.created_at ?? null} propio />
          </div>
          {situacion.documentos.length ? (
            <div className="border-t border-filete">
              <DocumentosMentor situacion={situacion} />
            </div>
          ) : null}
        </Bloque>

        {!pendiente ? (
          <Bloque className="mb-6">
            <TituloBloque>Tu foto, si quieres</TituloBloque>
            <div className="px-4 py-4">
              <MiFoto nombre={persona.full_name ?? persona.email ?? ""} foto={foto} />
            </div>
          </Bloque>
        ) : null}

        {!formulario ? (
          <Bloque>
            <p className="px-4 py-4 text-sm text-cuerpo">
              El texto del Acuerdo todavía no está listo. Vuelve a entrar en unos días, o escríbenos a{" "}
              <a href={`mailto:${CORREO_DUDAS_NDA}`} className="enlace text-acento-texto">
                {CORREO_DUDAS_NDA}
              </a>
              .
            </p>
          </Bloque>
        ) : pendiente ? (
          <details>
            <summary className="accion cursor-pointer text-sm text-titular">Corregir mis datos y firmar otra vez</summary>
            <Bloque className="mt-4">
              <div className="px-4 py-4">{formulario}</div>
            </Bloque>
          </details>
        ) : (
          <Bloque>
            <div className="px-4 py-4">{formulario}</div>
          </Bloque>
        )}
      </main>
    </Marco>
  );
}

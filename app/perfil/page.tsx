import { redirect } from "next/navigation";
import { MarcoDeRol } from "@/components/marco-con-menu";
import { CambiarContrasena, MiSala, MisDatos, ResumenAvisos } from "@/components/formularios/perfil";
import { MiFoto } from "@/components/formularios/foto";
import { FirmarDocumentoMentor } from "@/components/formularios/mentor";
import { DocumentosMentor, SinDocumentos } from "@/components/vistas/mentor";
import { exigirAcuerdoMentor } from "@/lib/acuerdo-mentor";
import { leerMiSituacionMentor, leerPlantillaMentor } from "@/lib/datos/mentor";
import { lugarDelNda } from "@/lib/nda-servidor";
import { firmarFotos } from "@/lib/datos/logos";
import { leerModoPruebasPantalla } from "@/lib/datos/modo-pruebas";
import { clienteServidor, esIwl, personaActual } from "@/lib/supabase/servidor";
import { Bloque, Metadato, TituloBloque } from "@/components/ui/primitivas";
import { fecha } from "@/lib/utils";

export const metadata = { title: "Mi cuenta · Plataforma IWL" };

/**
 * La cuenta de quien mira.
 *
 * Nombre y apellidos —con ellos se firma por IWL—, la foto, el LinkedIn y la contraseña que
 * puso la dirección al dar de alta. Mientras nadie la cambie, la dirección la conoce, y eso vale para
 * empezar pero no para quedarse.
 *
 * El tema lo decide quién entra, igual que en el resto: consola oscura para
 * IWL, papel para la compañía.
 */
export default async function Perfil() {
  const persona = await personaActual();
  if (!persona) redirect("/entrar?siguiente=/perfil");
  await exigirAcuerdoMentor();
  const mentor = await leerMiSituacionMentor();
  // Un Anexo I nuevo sale de la versión de su propio Acuerdo: es parte de él
  const plantillaAnexo = mentor?.acuerdo ? await leerPlantillaMentor(mentor.acuerdo.plantilla_id) : null;
  const lugar = plantillaAnexo ? await lugarDelNda() : "";
  const { data: preferencias } = await (await clienteServidor())
    .from("profiles")
    .select("resumen_avisos, linkedin_url, resumen_elegido_at")
    .eq("id", persona.id)
    .single();
  const { data: sala } = esIwl(persona.role)
    ? await (await clienteServidor()).from("salas_reuniones").select("enlace").eq("profile_id", persona.id).maybeSingle()
    : { data: null };
  const modo = await leerModoPruebasPantalla();
  const foto = persona.photo_path
    ? (await firmarFotos([persona.photo_path])).get(persona.photo_path)
    : null;

  return (
    // Se llega desde el menú: dentro del marco de su rol (REVISION, 24 nov)
    <MarcoDeRol>

      <main className="mx-auto w-full max-w-2xl px-6 py-8">
        <div className="relative mb-6 pl-4">
          <span className="filete-acento absolute inset-y-0 left-0 w-0.5 rounded-full" />
          <h1 className="titular-marca text-xl text-titular">Mi cuenta</h1>
          <p className="mt-2 text-sm text-secundario">
            {[persona.full_name, persona.last_name].filter(Boolean).join(" ") || persona.email}
          </p>
        </div>

        <Bloque className="mb-6">
          <TituloBloque>Tus datos</TituloBloque>
          <p className="border-b border-filete px-4 py-3 text-sm text-secundario">
            Como en tu documento de identidad.
            {persona.role === "admin_iwl"
              ? " Con ellos firmas por Inception Woman Lab: es como sales en las actas de comité."
              : ""}
          </p>
          <div className="flex flex-col gap-6 px-4 py-4">
            <MisDatos
              nombre={persona.full_name ?? ""}
              apellidos={persona.last_name ?? ""}
              linkedin={preferencias?.linkedin_url ?? ""}
            />
            {/*
              La foto sale donde sale la persona dentro de la plataforma:
              barra lateral, equipos, mentores, comentarios. No en los PDF
              ni en los correos.
            */}
            <div className="border-t border-filete pt-4">
              <MiFoto nombre={persona.full_name ?? persona.email ?? ""} foto={foto} />
            </div>
          </div>
        </Bloque>

        {mentor ? (
          <Bloque id="documentos" className="mb-6 scroll-mt-24">
            <TituloBloque>Mis documentos</TituloBloque>
            {mentor.documentos.length ? <DocumentosMentor situacion={mentor} /> : <SinDocumentos />}
            {mentor.acuerdo && plantillaAnexo ? (
              <div className="flex flex-col gap-3 border-t border-filete px-4 py-4">
                <p className="text-sm text-secundario">
                  {mentor.pendiente
                    ? `Has firmado un Anexo I nuevo y falta la firma de IWL. Mientras tanto vale el del ${fecha(mentor.perfil?.contrafirmado_at)}.`
                    : "¿Ha cambiado tu perfil, tu domicilio o tu disponibilidad? Firma un Anexo I nuevo. El que tienes vale hasta que IWL firme el nuevo."}
                </p>
                {/* Al firmarse uno se cierra, y el formulario empieza con lo último */}
                <details key={mentor.documentos[0]?.id}>
                  <summary className="accion cursor-pointer text-sm text-titular">Cambiar los datos de mi Anexo I</summary>
                  <div className="mt-4">
                    <FirmarDocumentoMentor
                      tipo="anexo_i"
                      plantilla={plantillaAnexo}
                      lugar={lugar}
                      correo={persona.email ?? ""}
                      nombre={persona.full_name ?? ""}
                      apellidos={persona.last_name ?? ""}
                      perfil={(mentor.pendiente ?? mentor.perfil)?.datos ?? null}
                    />
                  </div>
                </details>
              </div>
            ) : null}
          </Bloque>
        ) : null}

        {esIwl(persona.role) ? (
          <Bloque id="sala" className="mb-6 scroll-mt-24">
            <TituloBloque>Mi sala de reuniones</TituloBloque>
            <p className="border-b border-filete px-4 py-3 text-sm text-secundario">
              Tu enlace permanente de Google Meet, Zoom o Teams. Se pone solo en las videollamadas con candidatas que
              propongas, al confirmarse la fecha. Sin sala, la plataforma crea una de Jitsi para
              cada reunión, y al abrirla Jitsi te pide iniciar sesión con Google, GitHub o Facebook.
            </p>
            <div className="px-4 py-4">
              <MiSala actual={sala?.enlace ?? ""} />
            </div>
          </Bloque>
        ) : null}

        {esIwl(persona.role) || persona.role === "mentor" || persona.role === "fundadora" ? (
          <Bloque className="mb-6">
            <TituloBloque>Resumen de avisos por correo</TituloBloque>
            <p className="border-b border-filete px-4 py-3 text-sm text-secundario">
              Un correo al día, cuando hay algo: los avisos que tengas abiertos
              y lo que te toca desde ayer, como un hito que vence o el avance
              del mes. En vez de un correo por aviso.
            </p>
            {modo.activo && !preferencias?.resumen_elegido_at ? (
              <p className="border-b border-filete px-4 py-3 text-sm text-cuerpo" data-modo-pruebas-resumen>
                La plataforma está en modo pruebas: el resumen no le llega a
                nadie que no lo haya elegido aquí. Si quieres probarlo, elige
                «Cada mañana» y guarda.
              </p>
            ) : null}
            <div className="px-4 py-4">
              <ResumenAvisos actual={(preferencias?.resumen_avisos as "diario" | "nunca") ?? "diario"} />
            </div>
          </Bloque>
        ) : null}

        <Bloque>
          <TituloBloque accion={<Metadato>{persona.email}</Metadato>}>
            Contraseña
          </TituloBloque>

          <p className="border-b border-filete px-4 py-3 text-sm text-secundario">
            Si tu contraseña te la dio el equipo de IWL, cámbiala: mientras no
            lo hagas, ellos la conocen. La nueva solo la sabrás tú, y si la
            pierdes se pone otra desde administración.
          </p>

          <div className="px-4 py-4">
            <CambiarContrasena />
          </div>
        </Bloque>
      </main>
    </MarcoDeRol>
  );
}

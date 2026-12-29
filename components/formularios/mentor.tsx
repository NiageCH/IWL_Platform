"use client";

import { useState } from "react";
import { contrafirmarDocumentoMentor, darDeAltaMentor, firmarDocumentoMentor, reenviarAccesoMentor } from "@/lib/acciones/mentor";
import { AreaTexto, Boton, Campo, Formulario, Texto } from "@/components/ui/formulario";
import { TextoNda } from "@/components/vistas/texto-nda";
import { CORREO_DUDAS_NDA } from "@/lib/contacto";
import {
  OTROS,
  SECTORES_MENTOR,
  completarAcuerdoMentor,
  faltanEn,
  plantillaAnexoI,
  type PerfilMentor,
} from "@/lib/mentor-texto";

/** Dar de alta: tres datos. Lo demás lo pone el mentor al firmar */
export function AltaMentor() {
  return (
    <Formulario accion={darDeAltaMentor}>
      {(r) => (
        <>
          <p className="text-sm text-secundario">
            Le llega un correo para elegir su contraseña. Al entrar completa sus datos y firma su Acuerdo de
            colaboración; hasta que lo firme también IWL no ve ninguna compañía ni se le puede asignar.
          </p>
          <Campo etiqueta="Nombre" obligatorio error={r.ok ? undefined : r.campos?.nombre}>
            <Texto name="nombre" required autoComplete="off" />
          </Campo>
          <Campo etiqueta="Apellidos" obligatorio error={r.ok ? undefined : r.campos?.apellidos}>
            <Texto name="apellidos" required autoComplete="off" />
          </Campo>
          <Campo etiqueta="Correo" obligatorio error={r.ok ? undefined : r.campos?.correo}>
            <Texto name="correo" type="email" required autoComplete="off" />
          </Campo>
          <div>
            <Boton>Dar de alta y enviar el acceso</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

export function ReenviarAccesoMentor({ id }: { id: string }) {
  return (
    <Formulario accion={reenviarAccesoMentor}>
      {() => (
        <>
          <input type="hidden" name="id" value={id} />
          <div>
            <Boton variante="secundario">Volver a enviarle el acceso</Boton>
          </div>
        </>
      )}
    </Formulario>
  );
}

/** La firma de IWL. El acuse es la pantalla: el documento pasa a firmado por las dos partes */
export function Contrafirmar({ id, como }: { id: string; como: string }) {
  return (
    <Formulario accion={contrafirmarDocumentoMentor} className="gap-2">
      {() => (
        <>
          <input type="hidden" name="id" value={id} />
          <div>
            <Boton>Contrafirmar</Boton>
          </div>
          <p className="text-xs text-metadato">
            Firmas por Inception Woman Lab como {como}. Quedan registrados la fecha y la hora, tu dirección IP y tu
            navegador.
          </p>
        </>
      )}
    </Formulario>
  );
}

const NUNCA: PerfilMentor = {
  documento: "",
  domicilio: "",
  telefono: "",
  trayectoria: "",
  areas: "",
  sectores: [],
  otros_sectores: "",
  disponibilidad: "",
  relaciones: "",
  perfil_publico: "",
};

/**
 * Los datos del Anexo I, el documento completado con ellos y la firma. El
 * texto se rellena mientras escribe, con el mismo código que el servidor al
 * firmar y el mismo intérprete que el PDF: lo que lee es lo que firma.
 *
 * Sirve para el Acuerdo y para un Anexo I que sustituye al firmado.
 */
export function FirmarDocumentoMentor({
  tipo,
  plantilla,
  lugar,
  correo,
  nombre: nombreInicial,
  apellidos: apellidosIniciales,
  perfil,
}: {
  tipo: "acuerdo" | "anexo_i";
  plantilla: { id: string; version: number; texto: string };
  lugar: string;
  correo: string;
  nombre: string;
  apellidos: string;
  perfil: Partial<PerfilMentor> | null;
}) {
  const [nombre, setNombre] = useState(nombreInicial);
  const [apellidos, setApellidos] = useState(apellidosIniciales);
  const [v, setV] = useState<PerfilMentor>({ ...NUNCA, ...perfil });
  const poner = (campo: keyof PerfilMentor) => (e: { currentTarget: { value: string } }) => {
    const valor = e.currentTarget.value;
    setV((antes) => ({ ...antes, [campo]: valor }));
  };
  const texto = completarAcuerdoMentor(tipo === "acuerdo" ? plantilla.texto : plantillaAnexoI(plantilla.texto), {
    ...v,
    nombre_apellidos: `${nombre} ${apellidos}`,
    correo,
    lugar,
  });
  const listo =
    Boolean(nombre.trim() && apellidos.trim() && v.sectores.length && (!v.sectores.includes(OTROS) || v.otros_sectores.trim())) &&
    faltanEn(texto).length === 0;
  const que = tipo === "acuerdo" ? "el Acuerdo y su Anexo I" : "el Anexo I";

  return (
    <Formulario accion={firmarDocumentoMentor} className="gap-6">
      {(r) => {
        const e = (c: string) => (r.ok ? undefined : r.campos?.[c]);
        return (
          <>
            <input type="hidden" name="tipo" value={tipo} />
            <input type="hidden" name="plantilla_id" value={plantilla.id} />
            <fieldset className="flex flex-col gap-4">
              <legend className="mb-2 text-sm font-semibold text-titular">1 · Tus datos</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <Campo etiqueta="Nombre" ayuda="Como en tu documento" obligatorio error={e("nombre")}>
                  <Texto name="nombre" required defaultValue={nombre} autoComplete="given-name" onChange={(x) => setNombre(x.currentTarget.value)} />
                </Campo>
                <Campo etiqueta="Apellidos" obligatorio error={e("apellidos")}>
                  <Texto name="apellidos" required defaultValue={apellidos} autoComplete="family-name" onChange={(x) => setApellidos(x.currentTarget.value)} />
                </Campo>
                <Campo etiqueta="Tu DNI, NIE o pasaporte" obligatorio error={e("documento")}>
                  <Texto name="documento" required defaultValue={v.documento} autoComplete="off" onChange={poner("documento")} />
                </Campo>
                <Campo etiqueta="Teléfono" obligatorio error={e("telefono")}>
                  <Texto name="telefono" type="tel" required defaultValue={v.telefono} autoComplete="tel" onChange={poner("telefono")} />
                </Campo>
              </div>
              <Campo etiqueta="Domicilio" ayuda="Calle, número, código postal y ciudad. Ahí van las notificaciones" obligatorio error={e("domicilio")}>
                <Texto name="domicilio" required defaultValue={v.domicilio} autoComplete="street-address" onChange={poner("domicilio")} />
              </Campo>
              <Campo etiqueta="Trayectoria profesional" ayuda="Unas líneas: dónde has trabajado y en qué" obligatorio error={e("trayectoria")}>
                <AreaTexto name="trayectoria" rows={4} required defaultValue={v.trayectoria} onChange={poner("trayectoria")} />
              </Campo>
              <Campo etiqueta="Áreas de especialización" ayuda="Por ejemplo: estrategia comercial, fondeo, producto" obligatorio error={e("areas")}>
                <Texto name="areas" required defaultValue={v.areas} onChange={poner("areas")} />
              </Campo>
              <fieldset>
                <legend className="cifra mb-1.5 text-xs uppercase tracking-wide text-metadato">
                  Sectores en que puedes intervenir
                  <span aria-hidden="true" className="ml-1 text-acento-texto">*</span>
                </legend>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {SECTORES_MENTOR.map((s) => (
                    <label key={s} className="flex items-center gap-2 py-1 text-sm text-titular">
                      <input
                        type="checkbox"
                        name="sectores"
                        value={s}
                        className="size-4"
                        checked={v.sectores.includes(s)}
                        onChange={(x) => {
                          const marcado = x.currentTarget.checked;
                          setV((antes) => ({
                            ...antes,
                            // En el orden de la lista, no en el de marcarlos
                            sectores: SECTORES_MENTOR.filter((o) => (o === s ? marcado : antes.sectores.includes(o))),
                          }));
                        }}
                      />
                      {s}
                    </label>
                  ))}
                </div>
                {e("sectores") ? <span className="text-xs text-mal">{e("sectores")}</span> : null}
              </fieldset>
              {v.sectores.includes(OTROS) ? (
                <Campo etiqueta="Qué otros sectores" obligatorio error={e("otros_sectores")}>
                  <Texto name="otros_sectores" required defaultValue={v.otros_sectores} onChange={poner("otros_sectores")} />
                </Campo>
              ) : null}
              <Campo etiqueta="Disponibilidad" ayuda="Por ejemplo: dos tardes por semana" obligatorio error={e("disponibilidad")}>
                <Texto name="disponibilidad" required defaultValue={v.disponibilidad} onChange={poner("disponibilidad")} />
              </Campo>
              <Campo
                etiqueta="Relaciones que declaras"
                ayuda="Las de la cláusula 10.1 del Acuerdo, sobre conflictos de interés. Si no tienes ninguna, escribe «Ninguna»"
                obligatorio
                error={e("relaciones")}
              >
                <AreaTexto name="relaciones" rows={2} required defaultValue={v.relaciones} onChange={poner("relaciones")} />
              </Campo>
              <Campo etiqueta="LinkedIn u otro perfil público" ayuda="Si lo tienes" error={e("perfil_publico")}>
                <Texto name="perfil_publico" defaultValue={v.perfil_publico} onChange={poner("perfil_publico")} />
              </Campo>
            </fieldset>

            <section>
              <h3 className="mb-2 text-sm font-semibold text-titular">
                2 · {tipo === "acuerdo" ? "Tu Acuerdo y tu Anexo I" : "Tu nuevo Anexo I"}, con tus datos
              </h3>
              <div
                className="max-h-[32rem] overflow-y-auto rounded-lg border border-filete bg-hundido py-5 pr-5 pl-2"
                tabIndex={0}
                aria-label={`Texto de ${que}, versión ${plantilla.version}`}
              >
                {/* Lo que falta se lee, no se ve el marcador. Solo aquí: así no se puede firmar */}
                <TextoNda texto={texto.replace(/\{\{\w+\}\}/g, "(por rellenar)")} />
              </div>
              <p className="mt-3 text-sm text-cuerpo">
                ¿Alguna duda? Escríbenos a{" "}
                <a href={`mailto:${CORREO_DUDAS_NDA}`} className="enlace text-acento-texto">
                  {CORREO_DUDAS_NDA}
                </a>{" "}
                antes de firmar.
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-titular">3 · Tu firma</h3>
              <label className="flex items-start gap-3 text-sm text-titular">
                <input type="checkbox" name="acepto" value="si" required className="mt-1 size-4" />
                <span>
                  He leído {que} y lo firmo.
                  {e("acepto") ? <span className="block text-xs text-mal">{e("acepto")}</span> : null}
                </span>
              </label>
              <p className="text-xs text-metadato">
                Quedan registrados tu nombre y tu documento, la fecha y la hora, tu dirección IP y tu navegador, la
                versión del texto ({plantilla.version}) y su huella. Después lo firma IWL.
              </p>
              {!listo ? (
                <p className="text-sm text-cuerpo" role="status">
                  Para firmar, rellena tus datos de arriba.
                </p>
              ) : null}
              <div>
                <Boton disabled={!listo}>{tipo === "acuerdo" ? "Firmar el Acuerdo" : "Firmar el Anexo I nuevo"}</Boton>
              </div>
            </section>
          </>
        );
      }}
    </Formulario>
  );
}

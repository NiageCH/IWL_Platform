import Link from "next/link";
import { FileText } from "lucide-react";
import { Contrafirmar, ReenviarAccesoMentor } from "@/components/formularios/mentor";
import { Estado } from "@/components/ui/estado";
import { Bloque, Metadato, SinDatos, TituloBloque } from "@/components/ui/primitivas";
import { LineaAcceso } from "@/components/vistas/acceso";
import type { AccesoLeido } from "@/lib/datos/acceso-candidata";
import { leerMiSituacionMentor, type Contrafirmante } from "@/lib/datos/mentor";
import {
  NOMBRE_DOCUMENTO,
  estadoAcuerdo,
  estadoDocumento,
  firmasDichas,
  pasosMentor,
  type SituacionMentor,
} from "@/lib/mentor";
import { diaYHora, fecha } from "@/lib/utils";

/** Lo firmado, con su estado, la fecha de cada firma y su PDF. Igual para el mentor y para dirección */
export function DocumentosMentor({ situacion }: { situacion: SituacionMentor }) {
  if (!situacion.documentos.length) return null;
  return (
    <ul className="divide-y divide-filete">
      {situacion.documentos.map((d) => (
        <li key={d.id} data-documento-mentor={d.tipo} className="flex flex-col gap-1 px-4 py-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="min-w-0 text-sm font-medium text-titular">{NOMBRE_DOCUMENTO[d.tipo]}</span>
            <Estado {...estadoDocumento(d, situacion)} />
            <span className="flex-1" />
            <a
              href={`/acuerdo-mentor/${d.id}`}
              target="_blank"
              rel="noopener"
              className="accion text-xs text-titular"
              aria-label={`Abrir en PDF: ${NOMBRE_DOCUMENTO[d.tipo]}, firmado el ${fecha(d.firmado_at)}`}
            >
              <FileText aria-hidden="true" className="size-4" />
              Abrir el PDF
            </a>
          </div>
          <p className="text-xs text-secundario">
            Firmado por {firmasDichas(d)} <Metadato>· versión {d.plantilla_version}</Metadato>
          </p>
        </li>
      ))}
    </ul>
  );
}

/** «Cuenta creada · Acuerdo firmado por él · Contrafirmado por IWL» */
export function PasosMentor({
  situacion,
  creada,
  propio = false,
}: {
  situacion: SituacionMentor;
  creada: string | null;
  /** Lo lee el propio mentor */
  propio?: boolean;
}) {
  return (
    <ol aria-label="Alta paso a paso" className="grid gap-3 sm:grid-cols-3">
      {pasosMentor(situacion, creada, propio).map((p) => (
        <li key={p.texto} className="flex flex-col gap-1">
          <span className="text-sm text-titular">{p.texto}</span>
          <span>
            <Estado valor={p.cuando ? "hecho" : "pendiente"} rotulo={p.cuando ? `El ${diaYHora(p.cuando)}` : "Pendiente"} />
          </span>
        </li>
      ))}
    </ol>
  );
}

/** El Acuerdo de un mentor en su ficha, para dirección */
export function AcuerdoDeMentor({
  mentorId,
  situacion,
  acceso,
  contrafirmante,
  yo,
}: {
  mentorId: string;
  situacion: SituacionMentor;
  acceso: AccesoLeido;
  contrafirmante: Contrafirmante | null;
  yo: string;
}) {
  const estado = estadoAcuerdo(situacion) ?? { valor: "hecho" as const, rotulo: "Firmado por las dos partes" };
  const pendiente = situacion.pendiente;
  const porEntrar = !acceso.cuenta?.contrasenaCambiada;
  return (
    <Bloque id="acuerdo-mentor" className="mb-8 scroll-mt-48">
      <TituloBloque accion={<Estado {...estado} />}>Acuerdo de colaboración</TituloBloque>
      <div className="flex flex-col gap-4 px-4 py-4">
        <PasosMentor situacion={situacion} creada={acceso.cuenta?.creada ?? null} />
        {!situacion.acuerdo ? (
          <p className="text-sm text-secundario">
            {situacion.margen
              ? situacion.margen.hasta
                ? `Ya acompañaba a compañías antes de firmarlo en la plataforma: conserva el acceso hasta el ${fecha(situacion.margen.hasta)}.`
                : "Ya acompañaba a compañías: conserva el acceso. Tendrá una semana para firmar desde que se cargue la plantilla en Programa."
              : "Hasta que firmen las dos partes no ve ninguna compañía ni se le puede asignar."}
          </p>
        ) : null}
        {porEntrar ? (
          <>
            <LineaAcceso acceso={acceso} esDireccion />
            <ReenviarAccesoMentor id={mentorId} />
          </>
        ) : null}
        {pendiente ? (
          contrafirmante?.profile_id === yo ? (
            <Contrafirmar id={pendiente.id} como={[contrafirmante.nombre, contrafirmante.cargo].filter(Boolean).join(", ")} />
          ) : (
            <p className="text-sm text-cuerpo">
              {contrafirmante ? (
                `Lo contrafirma ${contrafirmante.nombre}, desde su propia cuenta.`
              ) : (
                <>
                  Falta decir quién contrafirma por IWL.{" "}
                  <Link href="/admin/programa#acuerdo-mentor" className="enlace text-acento-texto">
                    Elegirlo en Programa
                  </Link>
                </>
              )}
            </p>
          )
        ) : null}
      </div>
      {situacion.documentos.length ? (
        <div className="border-t border-filete">
          <DocumentosMentor situacion={situacion} />
        </div>
      ) : null}
    </Bloque>
  );
}

/** Los que ya estaban y no lo han firmado: a dónde lleva su aviso */
export function MentoresSinAcuerdo({
  mentores,
}: {
  mentores: Array<{ id: string; nombre: string; companias: string[]; situacion: SituacionMentor }>;
}) {
  if (!mentores.length) return null;
  return (
    <Bloque id="mentores-sin-acuerdo" className="mb-6 scroll-mt-48">
      <TituloBloque>Mentores con compañías y sin su Acuerdo</TituloBloque>
      <p className="border-b border-filete px-4 py-3 text-sm text-secundario">
        Ya acompañaban a compañías antes de que el Acuerdo se firmara en la plataforma. Al entrar se les pide; pasado el
        plazo dejan de ver sus compañías hasta que esté firmado por las dos partes. No pierden la asignación.
      </p>
      <ul className="divide-y divide-filete">
        {mentores.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
            <Link href={`/admin/personas/${m.id}#acuerdo-mentor`} className="enlace text-sm font-medium text-titular">
              {m.nombre}
            </Link>
            <span className="min-w-0 flex-1 text-xs text-secundario">{m.companias.join(", ")}</span>
            <Estado {...estadoAcuerdo(m.situacion)!} />
          </li>
        ))}
      </ul>
    </Bloque>
  );
}

/** Mientras dura el margen, en todas sus pantallas */
export async function FranjaAcuerdoMentor() {
  const s = await leerMiSituacionMentor();
  if (!s || s.acuerdo || !s.margen?.hasta) return null;
  return (
    <div role="status" data-franja-acuerdo className="es-atencion flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-filete bg-papel px-6 py-2 text-xs text-titular">
      <span>
        {s.pendiente
          ? "Has firmado tu Acuerdo de colaboración. Falta la firma de IWL."
          : `Tu Acuerdo de colaboración con IWL está sin firmar. Tienes hasta el ${fecha(s.margen.hasta)}; después dejas de ver tus compañías hasta que esté firmado.`}
      </span>
      <Link href="/tu-acuerdo" className="enlace text-acento-texto">
        {s.pendiente ? "Verlo" : "Leerlo y firmarlo"}
      </Link>
    </div>
  );
}

export function SinDocumentos() {
  return <SinDatos>Todavía no has firmado nada. Tu Acuerdo de colaboración aparecerá aquí al firmarlo.</SinDatos>;
}

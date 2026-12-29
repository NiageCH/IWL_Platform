import "server-only";
import { clienteServicio, marcarContrasenaTemporal } from "@/lib/supabase/servicio";
import { clienteServidor } from "@/lib/supabase/servidor";
import { generarClave } from "@/lib/claves";
import { notificar, type ResultadoCorreo } from "@/lib/correo";

/**
 * Lo que le llega a ella cuando un comité o dirección deciden: su cuenta, o
 * el mensaje de un descarte (REVISION, 24 y 25 dic). Sale solo, con la
 * acción que lo provoca, y lo usan tanto el acta que se cierra como los
 * botones para repetirlo.
 *
 * No comprueba quién lo pide: eso es de la acción que llama, antes. Lo que
 * la base sí decide —a quién se le puede dar acceso— va con la sesión.
 */

export type ResultadoAcceso =
  /** `apuntado`: si el correo quedó en `correos`. Si no, no hay nada que reintentar */
  | { ok: true; correo: string; envio: ResultadoCorreo["estado"]; apuntado: boolean; error?: string }
  | { ok: false; motivo: string };

/**
 * Su cuenta, creada si hace falta, y el correo con el enlace para elegir
 * contraseña. La temporal no sale de aquí: ni a la pantalla ni al correo. Si
 * alguna vez hace falta una, `npm run cuentas:nube -- --reponer`.
 */
export async function enviarAcceso(candidaturaId: string, autor: string): Promise<ResultadoAcceso> {
  const supabase = await clienteServidor();
  const { data: c } = await supabase
    .from("candidaturas")
    .select("nombre, contacto_email, contacto_nombre, contacto_apellidos, profile_id, company_id")
    .eq("id", candidaturaId)
    .maybeSingle();
  if (!c) return { ok: false, motivo: "esa candidatura ya no está" };
  if (!c.contacto_email) return { ok: false, motivo: "no tiene correo de contacto" };

  const servicio = clienteServicio();
  // Auth guarda los correos en minúsculas; el de contacto va como lo escribió ella
  let correo = c.contacto_email.trim().toLowerCase();
  let profileId = c.profile_id;

  if (profileId) {
    const { data: perfil } = await servicio
      .from("profiles")
      .select("email, contrasena_cambiada_at")
      .eq("id", profileId)
      .maybeSingle();
    if (perfil?.contrasena_cambiada_at) {
      return { ok: false, motivo: "ya entró y eligió su contraseña. Si la ha olvidado, la cambia ella en la entrada" };
    }
    correo = perfil?.email ?? correo;
  } else {
    const { data: existente } = await servicio.from("profiles").select("id").eq("email", correo).maybeSingle();
    let nueva = false;
    if (existente) {
      profileId = existente.id;
    } else {
      const { data: creada, error } = await servicio.auth.admin.createUser({
        email: correo,
        email_confirm: true,
        password: generarClave(),
        user_metadata: { full_name: c.contacto_nombre, last_name: c.contacto_apellidos },
      });
      if (error || !creada.user) return { ok: false, motivo: error?.message ?? "no se ha podido crear la cuenta" };
      profileId = creada.user.id;
      nueva = true;
      const { error: falloMarca } = await marcarContrasenaTemporal(servicio, profileId);
      if (falloMarca) {
        await servicio.auth.admin.deleteUser(profileId);
        return { ok: false, motivo: falloMarca.message };
      }
    }

    const { error: falloAcceso } = await supabase.rpc("dar_acceso_candidatura", {
      p_candidatura: candidaturaId,
      p_profile: profileId,
    });
    if (falloAcceso) {
      // La recién creada no se queda huérfana: sin acceso no sirve para nada
      if (nueva) await servicio.auth.admin.deleteUser(profileId);
      return {
        ok: false,
        // Una cuenta, una candidatura: lo dice la base, con su nombre de índice
        motivo:
          falloAcceso.code === "23505"
            ? "la cuenta de ese correo ya está en otra candidatura. Cambia el correo de contacto de esta"
            : falloAcceso.message.replace(/\.$/, ""),
      };
    }
  }

  const envio = await notificar(
    { correo, nombre: c.contacto_nombre, profileId },
    "acceso_dado",
    { nombre: c.contacto_nombre, startup: c.nombre },
    { candidaturaId, companyId: c.company_id, autor },
  );
  return { ok: true, correo, envio: envio.estado, apuntado: envio.id !== null, error: envio.error };
}

/** El mensaje de un descarte. `null` si no hay a quién o no hay mensaje */
export async function enviarDescarte(
  candidaturaId: string,
  mensaje: string | null,
  autor: string,
): Promise<(ResultadoCorreo & { correo: string }) | null> {
  const supabase = await clienteServidor();
  const { data: c } = await supabase
    .from("candidaturas")
    .select("nombre, contacto_nombre, contacto_email")
    .eq("id", candidaturaId)
    .maybeSingle();
  if (!c?.contacto_email || !mensaje?.trim()) return null;
  const r = await notificar(
    { correo: c.contacto_email, nombre: c.contacto_nombre },
    "descarte",
    { startup: c.nombre, mensaje },
    { candidaturaId, autor },
  );
  return { ...r, correo: c.contacto_email };
}

/**
 * Lo que toca al cerrarse un acta. Nunca hace fallar la firma, que ya está
 * hecha: si la cuenta no se puede crear, queda en «Qué ha pasado» con su
 * porqué, y el alta paso a paso ofrece repetirlo.
 */
export async function trasCerrarActa(actaId: string, autor: string): Promise<void> {
  const supabase = await clienteServidor();
  const { data: a } = await supabase
    .from("comite_actas")
    .select("candidatura_id, decision, mensaje, candidaturas(company_id)")
    .eq("id", actaId)
    .maybeSingle();
  if (!a) return;

  if (a.decision === "descartada" || a.decision === "no_entra") {
    await enviarDescarte(a.candidatura_id, a.mensaje, autor);
    return;
  }
  // Sin compañía es del proceso anterior, sin NDA: su cuenta va por otro camino
  const conFicha = Boolean((a.candidaturas as unknown as { company_id: string | null } | null)?.company_id);
  if (a.decision !== "preseleccionada" || !conFicha) return;

  let motivo: string | null = null;
  let titulo = "No se ha podido crear su cuenta";
  try {
    const r = await enviarAcceso(a.candidatura_id, autor);
    if (!r.ok) motivo = r.motivo;
    else if (!r.apuntado) {
      titulo = "Tiene cuenta, pero su correo no se ha podido preparar";
      motivo = r.error ?? "sin motivo";
    }
  } catch (e) {
    motivo = e instanceof Error ? e.message : String(e);
  }
  if (motivo) {
    await supabase.from("candidatura_eventos").insert({
      candidatura_id: a.candidatura_id,
      tipo: "nota",
      titulo,
      detalle: `${motivo}. Se repite en «Qué ve ella».`,
      created_by: autor,
    });
  }
}

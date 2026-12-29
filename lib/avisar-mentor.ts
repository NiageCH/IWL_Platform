import "server-only";
import { clienteServicio, marcarContrasenaTemporal } from "@/lib/supabase/servicio";
import { generarClave } from "@/lib/claves";
import { notificar } from "@/lib/correo";
import { nombreRol } from "@/lib/personas";
import type { ResultadoAcceso } from "@/lib/avisar-candidata";

/**
 * La cuenta de un mentor y el correo para elegir contraseña (REVISION, 28
 * dic). La temporal no sale de aquí. No comprueba quién lo pide: eso es de
 * la acción que llama, antes.
 */
export async function crearMentor(
  d: { nombre: string; apellidos: string; correo: string },
  autor: string,
): Promise<ResultadoAcceso & { id?: string }> {
  const servicio = clienteServicio();
  // Auth guarda los correos en minúsculas
  const correo = d.correo.trim().toLowerCase();
  const { data: existente } = await servicio.from("profiles").select("role").eq("email", correo).maybeSingle();
  if (existente) {
    return {
      ok: false,
      motivo:
        existente.role === "mentor"
          ? "ese correo ya es de un mentor. Desde su ficha se le vuelve a enviar el acceso"
          : `ese correo ya tiene cuenta, como ${nombreRol(existente.role)}. Si ahora es mentor, cámbiale el rol en la lista`,
    };
  }
  const { data: creada, error } = await servicio.auth.admin.createUser({
    email: correo,
    email_confirm: true,
    password: generarClave(),
    user_metadata: { full_name: d.nombre, last_name: d.apellidos },
  });
  if (error || !creada.user) return { ok: false, motivo: error?.message ?? "no se ha podido crear la cuenta" };
  const id = creada.user.id;
  const { error: falloMarca } = await marcarContrasenaTemporal(servicio, id);
  const { error: falloPerfil } = await servicio
    .from("profiles")
    .update({ full_name: d.nombre, last_name: d.apellidos, role: "mentor" })
    .eq("id", id);
  if (falloMarca || falloPerfil) {
    // A medias no sirve: con otro rol entraría donde no le toca
    await servicio.auth.admin.deleteUser(id);
    return { ok: false, motivo: (falloMarca ?? falloPerfil)!.message };
  }
  return { ...(await enviarAccesoMentor(id, autor)), id };
}

export async function enviarAccesoMentor(profileId: string, autor: string): Promise<ResultadoAcceso> {
  const { data: p } = await clienteServicio()
    .from("profiles")
    .select("email, full_name, role, is_active, contrasena_cambiada_at")
    .eq("id", profileId)
    .maybeSingle();
  if (!p?.email || p.role !== "mentor") return { ok: false, motivo: "no es la cuenta de un mentor" };
  if (!p.is_active) return { ok: false, motivo: "su cuenta está archivada. Devuélvele antes el acceso" };
  if (p.contrasena_cambiada_at) {
    return { ok: false, motivo: "ya entró y eligió su contraseña. Si la ha olvidado, la cambia desde la entrada" };
  }
  const envio = await notificar(
    { correo: p.email, nombre: p.full_name, profileId },
    "acceso_mentor",
    { nombre: p.full_name },
    { autor },
  );
  return { ok: true, correo: p.email, envio: envio.estado, apuntado: envio.id !== null, error: envio.error };
}

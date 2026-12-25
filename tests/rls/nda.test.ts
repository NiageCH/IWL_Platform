import { describe, expect, it } from "vitest";
import { USUARIOS, clienteServicio, entrarComo } from "./clientes";

/**
 * La plantilla del NDA: si una versión se pudiera editar, el hash dejaría
 * de decir qué se aceptó. Aceptarlo se prueba en `presentarse.test.ts`.
 */

describe("la plantilla", () => {
  it("una versión no se edita ni se borra, ni con la clave de servicio", async () => {
    const servicio = clienteServicio();
    const { data: vigente } = await servicio
      .from("nda_plantillas")
      .select("id, texto")
      .order("version", { ascending: false })
      .limit(1)
      .single();

    const { error: editar } = await servicio
      .from("nda_plantillas")
      .update({ texto: "Otro texto" })
      .eq("id", vigente!.id);
    expect(editar?.message).toMatch(/no se edita ni se borra/);

    const { error: borrar } = await servicio.from("nda_plantillas").delete().eq("id", vigente!.id);
    expect(borrar?.message).toMatch(/no se edita ni se borra/);
  });

  it("solo dirección crea versiones nuevas", async () => {
    const equipo = await entrarComo(USUARIOS.equipoIwl);
    const { error } = await equipo
      .from("nda_plantillas")
      .insert({ texto: "Un texto cualquiera", version: 0, hash: "" });
    expect(error).not.toBeNull();
  });

  it("el hash lo calcula la base, sobre el texto exacto", async () => {
    const servicio = clienteServicio();
    const { data } = await servicio
      .from("nda_plantillas")
      .select("texto, hash")
      .order("version", { ascending: false })
      .limit(1)
      .single();
    const esperado = Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data!.texto))),
    )
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    expect(data!.hash).toBe(esperado);
  });
});

describe("el proceso anterior", () => {
  it("sus funciones ya no existen, ni con la clave de servicio", async () => {
    const servicio = clienteServicio();
    for (const f of ["firmar_nda", "contrafirmar_nda", "registrar_nda_externo", "firmar_candidatura", "dar_acceso_fundadora"]) {
      const { error } = await servicio.rpc(f);
      expect(error?.code, f).toBe("PGRST202");
    }
  });

  it("nadie vuelve a entrar en sus pasos: el Embudo no los enseña", async () => {
    const servicio = clienteServicio();
    for (const estado of ["nda", "entrada"]) {
      const { error } = await servicio.from("candidaturas").update({ estado }).eq("id", "00000000-0000-0000-0005-000000000004");
      expect(error?.message).toMatch(/proceso anterior/);
    }
  });
});

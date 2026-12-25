import { describe, expect, it } from "vitest";
import { USUARIOS, entrarComo } from "./clientes";

/** El último acceso sale de `auth`, que nadie más lee: solo IWL, y cada cual el suyo */
describe("el último acceso de una persona", () => {
  const leer = async (quien: string, deQuien: string) => {
    const sesion = await entrarComo(quien);
    const { data } = await sesion.from("admin_personas").select("email, ultimo_acceso").eq("email", deQuien).maybeSingle();
    return data;
  };

  it("dirección ve el de quien ha entrado", async () => {
    await entrarComo(USUARIOS.fundadoraMarea);
    expect((await leer(USUARIOS.admin, USUARIOS.fundadoraMarea))?.ultimo_acceso).toBeTruthy();
  });

  it("una fundadora ve el suyo y no el de su socia, aunque a ella sí la vea", async () => {
    await entrarComo(USUARIOS.ctoMarea);
    expect((await leer(USUARIOS.fundadoraMarea, USUARIOS.fundadoraMarea))?.ultimo_acceso).toBeTruthy();
    expect(await leer(USUARIOS.fundadoraMarea, USUARIOS.ctoMarea)).toEqual({
      email: USUARIOS.ctoMarea,
      ultimo_acceso: null,
    });
  });
});

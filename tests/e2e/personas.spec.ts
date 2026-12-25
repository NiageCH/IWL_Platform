import { expect, test } from "@playwright/test";
import {
  USUARIOS,
  accionPersona,
  actualizar,
  borrar,
  borrarCuenta,
  crearCuenta,
  entrarComo,
  insertar,
  preseleccionar,
} from "./entrada";

/**
 * Personas y accesos: dos pestañas, Internos y Fundadoras (REVISION, 25
 * dic). Con una preseleccionada y una descartada recién creadas, que la
 * semilla no trae.
 */

const COHORTE = "00000000-0000-0000-0003-000000000001";

/** Una candidatura preseleccionada, con la cuenta de su fundadora dentro */
async function conCuenta(nombre: string, correo: string) {
  const c = await insertar<{ id: string }>("candidaturas", {
    cohort_id: COHORTE,
    nombre,
    contacto_nombre: "Fundadora",
    contacto_email: correo,
    estado: "comite",
  });
  const { compania } = await preseleccionar(c.id);
  const id = await crearCuenta(correo);
  await actualizar("profiles", { id: `eq.${id}` }, { role: "fundadora", full_name: `Fundadora de ${nombre}` });
  await insertar("company_members", { company_id: compania, profile_id: id, member_role: "fundadora" });
  return { candidatura: c.id, compania };
}

test("las fundadoras van por proyecto, y la de una descartada no se pierde", async ({ page }) => {
  const sello = Date.now();
  const viva = { nombre: `Viva ${sello}`, correo: `e2e.viva.${sello}@ejemplo.test` };
  const fuera = { nombre: `Fuera ${sello}`, correo: `e2e.fuera.${sello}@ejemplo.test` };
  const creadas: Array<{ candidatura: string; compania: string }> = [];
  try {
    creadas.push(await conCuenta(viva.nombre, viva.correo));
    creadas.push(await conCuenta(fuera.nombre, fuera.correo));
    await actualizar(
      "candidaturas",
      { id: `eq.${creadas[1].candidatura}` },
      { estado: "descartada", descartada_at: new Date().toISOString(), descartada_motivo: "Prueba de Personas y accesos" },
    );

    // Se abre en Internos, y ahí no hay fundadoras
    await entrarComo(page, USUARIOS.admin, "/admin/personas");
    const pestanas = page.getByRole("navigation", { name: "Internos y fundadoras" });
    await expect(pestanas.getByRole("link", { name: /^Internos/ })).toHaveAttribute("aria-current", "page");
    await expect(page.getByText(viva.correo)).toHaveCount(0);

    // La pestaña queda en la dirección, y enlazarla la abre
    await pestanas.getByRole("link", { name: /^Fundadoras/ }).click();
    await expect(page).toHaveURL(/#fundadoras$/);
    await page.reload();
    await expect(pestanas.getByRole("link", { name: /^Fundadoras/ })).toHaveAttribute("aria-current", "page");

    // «En curso», por defecto: la preseleccionada con su grupo y su estado
    const bloque = (titulo: string) =>
      page.locator("section").filter({ has: page.getByRole("heading", { name: titulo, exact: true }) });
    const filtro = page.getByRole("group", { name: "Filtrar por estado del proyecto" });
    await expect(filtro.getByRole("button", { name: /^En curso/ })).toHaveAttribute("aria-pressed", "true");
    await expect(bloque(viva.nombre).getByText("Preseleccionada", { exact: true })).toBeVisible();
    await expect(bloque(viva.nombre).getByText(viva.correo)).toBeVisible();
    await expect(bloque(viva.nombre).getByText("Sin entrar todavía")).toBeVisible();

    // La de la descartada, en «Sin proyecto», diciendo de dónde viene
    await expect(bloque(fuera.nombre)).toHaveCount(0);
    await expect(bloque("Sin proyecto").getByText(fuera.correo)).toBeVisible();
    await expect(bloque("Sin proyecto").getByText(`Su proyecto, ${fuera.nombre}, se descartó.`, { exact: false })).toBeVisible();

    // Y su proyecto, a un clic
    await filtro.getByRole("button", { name: /^Descartadas/ }).click();
    await expect(bloque(fuera.nombre).getByText("Descartada", { exact: true })).toBeVisible();
    await expect(bloque(viva.nombre)).toHaveCount(0);

    // El buscador mira la pestaña entera, esté el proyecto como esté
    const buscador = page.getByRole("searchbox", { name: "Buscar por nombre o correo" });
    await buscador.fill(viva.correo.toUpperCase());
    await expect(bloque(viva.nombre)).toBeVisible();
    await expect(bloque(fuera.nombre)).toHaveCount(0);
    await buscador.fill("mentor@iwl.test");
    await expect(page.getByText(/Nadie con ese nombre o correo en esta pestaña\. Prueba en Internos/)).toBeVisible();
  } finally {
    for (const c of creadas) {
      await borrar("candidaturas", { id: c.candidatura });
      await borrar("companies", { id: c.compania });
    }
    await borrarCuenta(viva.correo);
    await borrarCuenta(fuera.correo);
  }
});

test("cambiar el rol pasa a la persona de pestaña sin llevarse el acuse", async ({ page }) => {
  const correo = `e2e.rol.${Date.now()}@iwl.test`;
  try {
    const id = await crearCuenta(correo);
    await actualizar("profiles", { id: `eq.${id}` }, { role: "mentor", full_name: "Cambia de pestaña" });

    await entrarComo(page, USUARIOS.admin, "/admin/personas");
    const papeles = page.getByRole("group", { name: "Filtrar por papel" });
    await papeles.getByRole("button", { name: /^Niage/ }).click();
    await expect(page.getByText(correo)).toHaveCount(0);
    await papeles.getByRole("button", { name: /^Mentores/ }).click();

    const panel = await accionPersona(page, correo, "Cambiar el rol");
    await panel.locator('select[name="role"]').selectOption("lector_externo");
    await panel.getByRole("button", { name: "Cambiar el rol" }).click();
    await expect(panel.getByText("Rol actualizado.")).toBeVisible();
    await expect(page.locator("li").filter({ hasText: correo })).toHaveCount(0);
    await panel.getByRole("button", { name: "Cerrar" }).click();

    await page.getByRole("link", { name: /^Fundadoras/ }).click();
    const fila = page.locator("li").filter({ hasText: correo });
    await expect(fila.getByText("Lectura externa")).toBeVisible();

    // Archivarla la deja en su sitio, sin acceso y con cómo devolvérselo
    const acceso = await accionPersona(page, correo, "Archivar");
    await acceso.getByRole("button", { name: "Archivar" }).click();
    await expect(acceso.getByText(/Deja de entrar, pero su trabajo sigue/)).toBeVisible();
    await expect(acceso.getByRole("button", { name: "Devolver el acceso" })).toBeVisible();
    await expect(fila.getByText("Sin acceso", { exact: true })).toBeVisible();
  } finally {
    await borrarCuenta(correo);
  }
});

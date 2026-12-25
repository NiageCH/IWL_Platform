import { test } from "@playwright/test";
import { USUARIOS, entrarComo } from "../e2e/entrada";

/**
 * Personas y accesos, las dos pestañas con la semilla, para la revisión del
 * 25 dic. Van a `docs/constancia`, que no se versiona: la semilla local
 * lleva gente de verdad.
 */
test("las dos pestañas de Personas y accesos", async ({ page }) => {
  const dispositivo = test.info().project.name;
  const captura = (nombre: string) =>
    page.screenshot({ path: `docs/constancia/IWL_Personas_${nombre}_${dispositivo}.png`, fullPage: true });

  await entrarComo(page, USUARIOS.admin, "/admin/personas");
  await captura("1_Internos");
  await page.locator("li").filter({ hasText: "mentor@iwl.test" }).first().getByRole("button", { name: /^Acciones de/ }).click();
  await captura("2_Menu");
  await page.getByRole("menuitem", { name: "Sus proyectos" }).click();
  await captura("3_Panel");
  await page.getByRole("button", { name: "Cerrar" }).click();
  // En una página nueva: la anterior dejaba su alto, y la pestaña salía a medio cambiar de color
  await page.goto("/entrar");
  await page.goto("/admin/personas#fundadoras");
  await page.getByRole("group", { name: "Filtrar por estado del proyecto" }).waitFor();
  await page.waitForTimeout(400);
  await captura("4_Fundadoras");
});

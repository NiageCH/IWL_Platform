import { expect, test } from "@playwright/test";
import { USUARIOS, actualizar, conPlantillaDeAcuerdo, consultar, entrarComo, insertar, preseleccionadaQueEntra } from "../e2e/entrada";

/**
 * La propuesta de Acuerdo como la ve la fundadora, para la revisión del 30
 * dic: su inicio, la propuesta, la firma y la contrafirma de IWL.
 */
test("la propuesta de Acuerdo", async ({ page }) => {
  test.setTimeout(120_000);
  const dispositivo = test.info().project.name;
  const captura = (nombre: string, fullPage = true) =>
    page.screenshot({ path: `docs/constancia/IWL_Propuesta_${nombre}_${dispositivo}.png`, fullPage });
  const [antes] = await consultar<{ value: Record<string, string> }>("platform_settings", { key: "eq.mentor_contrafirmante" }, "value");
  const c = await preseleccionadaQueEntra("Captura");
  try {
    await actualizar("platform_settings", { key: "eq.mentor_contrafirmante" }, { value: { profile_id: c.admin, nombre: "Administradora de prueba", cargo: "Administradora" } });
    await conPlantillaDeAcuerdo(async () => {
      await entrarComo(page, USUARIOS.admin, `/cartera/${c.slug}/programa`);
      await page.locator("#asistente-hoja").getByRole("button", { name: "Generar la hoja de ruta" }).click();
      await expect.poll(async () => (await consultar("roadmap_stages", { company_id: `eq.${c.compania}` }, "id")).length).toBe(4);
      const a = await insertar<{ id: string }>("annexes", { company_id: c.compania, version: 1, duration_months: 12, committed_hours: 120, equity_pct: 3 });
      const fila = { id: `eq.${a.id}` };
      await actualizar("annexes", fila, { status: "propuesto", firmantes: [{ nombre: c.persona, calidad: "personal" }] });
      await actualizar("annexes", fila, { status: "borrador" });
      await actualizar("annexes", fila, { committed_hours: 140 });
      await actualizar("annexes", fila, { status: "propuesto" });

      await page.context().clearCookies();
      await entrarComo(page, c.correo, "/proyecto");
      await captura("1_Inicio", false);
      await page.goto("/proyecto/programa#propuesta");
      await captura("2_AlAbrir", false);
      await captura("3_Entera");
      await page.getByRole("button", { name: "Aceptar la propuesta" }).click();
      const firma = page.getByRole("region", { name: "Firma del Acuerdo" });
      await firma.scrollIntoViewIfNeeded();
      await captura("4_Firma", false);
      await firma.getByLabel(/Tu DNI, NIE o pasaporte/).fill("00000000T");
      await firma.getByRole("checkbox", { name: /He leído el Acuerdo/ }).check();
      await firma.getByRole("button", { name: "Firmar el Acuerdo" }).click();
      await firma.getByText(/Falta la firma de Inception Woman Lab/).waitFor();

      await page.context().clearCookies();
      await entrarComo(page, USUARIOS.admin, `/cartera/${c.slug}/programa`);
      await page.getByRole("button", { name: "Contrafirmar el Acuerdo" }).scrollIntoViewIfNeeded();
      await captura("5_Contrafirma", false);
    });
  } finally {
    await actualizar("platform_settings", { key: "eq.mentor_contrafirmante" }, { value: antes.value });
    await c.limpiar();
  }
});

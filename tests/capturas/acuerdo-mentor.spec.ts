import { test } from "@playwright/test";
import { USUARIOS, actualizar, borrar, borrarCuenta, consultar, crearCuenta, entrarComo } from "../e2e/entrada";

/**
 * El Acuerdo de mentor, para la revisión del 28 dic: datos, vista previa,
 * firma, contrafirma y «Mis documentos». A `docs/constancia`, que no se
 * versiona: la plantilla local es la de verdad.
 */
test("el Acuerdo de mentor", async ({ page }) => {
  test.setTimeout(120_000);
  const dispositivo = test.info().project.name;
  const captura = (nombre: string, fullPage = true) =>
    page.screenshot({ path: `docs/constancia/IWL_AcuerdoMentor_${nombre}_${dispositivo}.png`, fullPage });
  const correo = `mar.prueba.${Date.now()}@iwl.test`;
  const id = await crearCuenta(correo);
  const [antes] = await consultar<{ value: { nombre: string; cargo: string } }>("platform_settings", { key: "eq.mentor_contrafirmante" }, "value");
  const [admin] = await consultar<{ id: string }>("profiles", { email: `eq.${USUARIOS.admin}` }, "id");
  try {
    await actualizar("platform_settings", { key: "eq.mentor_contrafirmante" }, { value: { ...antes.value, profile_id: admin.id } });
    await actualizar("profiles", { id: `eq.${id}` }, { role: "mentor", full_name: "Mar", last_name: "Prueba Dos", contrasena_cambiada_at: new Date().toISOString() });

    await entrarComo(page, correo, "/tu-acuerdo");
    await captura("1_Datos");
    await page.getByLabel("Tu DNI, NIE o pasaporte").fill("00000000T");
    await page.getByLabel("Teléfono").fill("600 000 000");
    await page.getByLabel("Domicilio").fill("Calle de Prueba 1, 29001 Málaga");
    await page.getByLabel("Trayectoria profesional").fill("Quince años en desarrollo de producto sanitario.");
    await page.getByLabel("Áreas de especialización").fill("Producto, regulación sanitaria");
    await page.getByRole("checkbox", { name: "HealthTech" }).check();
    await page.getByLabel("Disponibilidad").fill("Dos tardes por semana");
    await page.getByLabel("Relaciones que declaras").fill("Ninguna");
    const texto = page.getByLabel(/^Texto de el Acuerdo/);
    await texto.evaluate((n) => n.scrollTo(0, n.scrollHeight));
    await texto.scrollIntoViewIfNeeded();
    await captura("2_VistaPrevia", false);
    await page.getByRole("checkbox", { name: /He leído el Acuerdo/ }).check();
    await page.getByRole("button", { name: "Firmar el Acuerdo" }).scrollIntoViewIfNeeded();
    await captura("3_Firma", false);
    await page.getByRole("button", { name: "Firmar el Acuerdo" }).click();
    await page.getByText("Ya lo has firmado", { exact: false }).waitFor();
    await captura("4_FaltaIWL");

    await page.context().clearCookies();
    await entrarComo(page, USUARIOS.admin, "/cartera");
    await page.locator('[data-aviso="mentor_por_contrafirmar"]').filter({ hasText: "Mar Prueba Dos" }).getByRole("link", { name: "Contrafirmar" }).click();
    const boton = page.locator("#acuerdo-mentor").getByRole("button", { name: "Contrafirmar" });
    await boton.waitFor();
    await page.waitForTimeout(300);
    await captura("5_Contrafirma");
    await boton.click();
    await page.locator("#acuerdo-mentor").getByText("Firmado por las dos partes").first().waitFor();
    await captura("6_Contrafirmado");

    await page.context().clearCookies();
    await entrarComo(page, correo, "/perfil");
    await page.locator("#documentos").waitFor();
    await captura("7_MisDocumentos");
  } finally {
    await actualizar("platform_settings", { key: "eq.mentor_contrafirmante" }, { value: antes.value });
    await borrar("correos", { profile_id: id });
    await borrarCuenta(correo);
  }
});

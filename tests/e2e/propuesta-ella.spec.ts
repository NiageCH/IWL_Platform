import { expect, test } from "@playwright/test";
import {
  USUARIOS,
  actualizar,
  conPlantillaDeAcuerdo,
  consultar,
  correosRecibidos,
  entrarComo,
  insertar,
  preseleccionadaQueEntra,
} from "./entrada";

/**
 * La propuesta de Acuerdo desde el lado de ella, de punta a punta (REVISION,
 * 30 dic · urgente). La primera fundadora real recibió el correo, abrió el
 * enlace y no la encontró: estaba, pero dos pantallas más allá, debajo de
 * los hitos y con otro nombre.
 *
 * Por eso aquí se entra **por la dirección que dice el correo**, y se
 * comprueba que la propuesta se ve sin bajar, no solo que existe.
 */
test("abre el enlace del correo, ve la propuesta, la comenta, la acepta y la firma, e IWL la contrafirma", async ({ page, browser }, info) => {
  test.setTimeout(150_000);
  const [quien] = await consultar<{ value: Record<string, string> }>("platform_settings", { key: "eq.mentor_contrafirmante" }, "value");
  const c = await preseleccionadaQueEntra("Propuesta");
  const suya = await browser.newContext({ ...info.project.use });
  const ella = await suya.newPage();
  try {
    await actualizar("platform_settings", { key: "eq.mentor_contrafirmante" }, {
      value: { profile_id: c.admin, nombre: "Administradora de prueba", cargo: "Administradora" },
    });
    await conPlantillaDeAcuerdo(async () => {
      // Dirección prepara la hoja de ruta y el Anexo, y se lo propone
      await entrarComo(page, USUARIOS.admin, `/cartera/${c.slug}/programa`);
      await page.locator("#asistente-hoja").getByRole("button", { name: "Generar la hoja de ruta" }).click();
      await expect.poll(async () => (await consultar("roadmap_stages", { company_id: `eq.${c.compania}` }, "id")).length).toBe(4);
      await page.getByRole("button", { name: "Abrir el Anexo" }).click();
      const cifras = page.locator("form", { has: page.locator('input[name="duration_months"]') });
      await cifras.locator('input[name="duration_months"]').fill("12");
      await cifras.locator('input[name="committed_hours"]').fill("120");
      await cifras.locator('input[name="equity_pct"]').fill("3");
      await cifras.getByRole("button", { name: "Guardar el Anexo" }).click();
      await expect(page.getByText("Anexo guardado.")).toBeVisible();
      const proponer = async () => {
        await page.getByText("Proponerle el Acuerdo", { exact: true }).first().click();
        await page
          .locator("form", { has: page.getByRole("button", { name: "Proponerle el Acuerdo" }) })
          .getByRole("button", { name: "Proponerle el Acuerdo" })
          .click();
        await expect(page.getByText(/Falta que ella la acepte/)).toBeVisible();
      };
      await proponer();

      // El correo lleva a la propuesta, no al inicio
      const [correo] = await correosRecibidos(c.correo);
      expect(correo.asunto).toBe(`Tu propuesta de Acuerdo · ${c.nombre}`);
      const enlace = new URL(correo.texto.match(/https?:\/\/\S+\/proyecto\S*/)![0]);
      expect(enlace.pathname + enlace.hash).toBe("/proyecto/programa#propuesta");

      // Sin sesión pide entrar y, dentro, cae en ella. Se ve sin bajar
      await ella.goto(enlace.pathname + enlace.hash);
      expect(new URL(ella.url()).pathname).toBe("/entrar");
      expect(new URL(ella.url()).searchParams.get("siguiente")).toBe("/proyecto/programa");
      await entrarComo(ella, c.correo, enlace.pathname);
      const propuesta = ella.locator("#propuesta");
      await expect(propuesta.getByRole("heading", { name: "Propuesta de Acuerdo", exact: true })).toBeInViewport();
      await expect(ella.getByRole("link", { name: "Propuesta de Acuerdo", exact: true })).toHaveAttribute("aria-current", "page");

      // En su inicio, en «Te toca» y arriba, con el botón que lleva
      await ella.goto("/proyecto");
      const toca = ella.locator('li[data-aviso="propuesta_acuerdo"]');
      await expect(toca).toContainText("Revisa la propuesta de Acuerdo de IWL");
      await expect(toca).toBeInViewport();
      await toca.getByRole("link", { name: "Ver la propuesta" }).click();
      await expect(ella).toHaveURL(/\/proyecto\/programa#propuesta$/);

      // Entera: el Acuerdo con sus datos, el Anexo y la hoja de ruta, y cada uno en PDF
      const texto = propuesta.getByRole("region", { name: "Texto del Acuerdo" });
      await expect(texto).toContainText(`${c.nombre}, sociedad pendiente de constituir`);
      await expect(texto).toContainText(`${c.persona}, a título personal`);
      await expect(texto).not.toContainText("{{");
      await expect(propuesta.getByText("120 h", { exact: true })).toBeVisible();
      await expect(propuesta.getByText("Sin financiación", { exact: true })).toBeVisible();
      await expect(propuesta.getByText("3 %", { exact: true })).toBeVisible();
      await expect(propuesta.getByText(/Tramo 4 · De facturación a invertible/)).toBeVisible();
      for (const [que, fichero] of [
        ["Descargar el Acuerdo en PDF", "AcuerdoIncorporacion"],
        ["Descargar el Anexo en PDF", "AnexoPrograma"],
        ["Descargar la hoja de ruta en PDF", "HojaDeRuta"],
      ]) {
        const href = await propuesta.getByRole("link", { name: que }).getAttribute("href");
        const pdf = await suya.request.get(new URL(href!, ella.url()).toString());
        expect(pdf.status(), que).toBe(200);
        expect(pdf.headers()["content-type"]).toBe("application/pdf");
        expect(pdf.headers()["content-disposition"]).toContain(`IWL_${fichero}_`);
      }
      await expect(propuesta.getByRole("region", { name: "Qué ha cambiado" })).toHaveCount(0);

      // La comenta, y sigue tocándole
      await propuesta.getByLabel("Comentar la propuesta").fill("Necesitamos más horas de mentoría.");
      await propuesta.getByRole("button", { name: "Enviar el comentario" }).click();
      await expect(propuesta.getByText("Sin responder todavía")).toBeVisible();
      await ella.goto("/proyecto");
      await expect(toca).toBeVisible();

      // IWL la cambia: una segunda, y ella ve en qué
      await page.getByRole("button", { name: "Volver a borrador para cambiarlo" }).click();
      await expect(cifras).toBeVisible();
      await ella.reload();
      await expect(toca).toHaveCount(0);
      await cifras.locator('input[name="committed_hours"]').fill("140");
      await cifras.getByRole("button", { name: "Guardar el Anexo" }).click();
      await expect(page.getByText("Anexo guardado.")).toBeVisible();
      await proponer();
      await ella.goto("/proyecto/programa");
      const cambios = propuesta.getByRole("region", { name: "Qué ha cambiado" });
      await expect(cambios).toContainText("Ahora: 140 h");
      await expect(cambios).not.toContainText("Texto del Acuerdo");

      // La acepta. Aceptada no es firmada: a dirección todavía no le toca
      await propuesta.getByRole("button", { name: "Aceptar la propuesta" }).click();
      await expect(propuesta.getByText(/aceptada el .*Falta firmarla/)).toBeVisible();
      const porFirmar = () => consultar("avisos", { company_id: `eq.${c.compania}`, tipo: "eq.anexo_aceptado", cerrado_at: "is.null" }, "id");
      expect(await porFirmar()).toHaveLength(0);
      await page.reload();
      await expect(page.getByText("Falta su firma")).toBeVisible();
      await expect(page.getByRole("button", { name: "Contrafirmar el Acuerdo" })).toHaveCount(0);

      // Le toca firmar, y firma
      await ella.goto("/proyecto");
      await expect(toca).toContainText("Firma el Acuerdo con IWL");
      await toca.getByRole("link", { name: "Firmar" }).click();
      const firma = propuesta.getByRole("region", { name: "Firma del Acuerdo" });
      await firma.getByLabel(/Tu DNI, NIE o pasaporte/).fill("00000000T");
      await firma.getByRole("checkbox", { name: /He leído el Acuerdo/ }).check();
      await firma.getByRole("button", { name: "Firmar el Acuerdo" }).click();
      await expect(firma.getByText(/Falta la firma de Inception Woman Lab/)).toBeVisible();
      expect(await porFirmar()).toHaveLength(1);
      await ella.goto("/proyecto");
      await expect(toca).toHaveCount(0);

      // IWL contrafirma: pasa a incubación
      await page.reload();
      await page.getByRole("button", { name: "Contrafirmar el Acuerdo" }).click();
      await expect(page.getByText(/^Firmado el \d/)).toBeVisible();
      const [despues] = await consultar<{ tramo: string }>("companies", { id: `eq.${c.compania}` }, "tramo");
      expect(despues.tramo).toBe("incubacion");
      expect(await porFirmar()).toHaveLength(0);

      // Se le dice por correo, con el PDF firmado por las dos partes
      const firmadoCorreo = (await correosRecibidos(c.correo, { esperar: 3 })).find((m) => /^Acuerdo firmado/.test(m.asunto));
      expect(firmadoCorreo?.asunto).toBe("Acuerdo firmado: ya formáis parte del programa de IWL");
      expect(firmadoCorreo?.texto).toContain(`${c.nombre} pasa a Seleccionada`);
      expect(firmadoCorreo?.texto).toMatch(/Ver mi proyecto: https?:\/\/\S+\/proyecto\s/);
      expect(firmadoCorreo?.adjuntos).toEqual(["Acuerdo firmado.pdf"]);

      // Y ella conserva su Acuerdo firmado
      await ella.goto("/proyecto/programa");
      const firmado = await ella.getByRole("link", { name: "Descargar el Acuerdo en PDF" }).getAttribute("href");
      expect((await suya.request.get(new URL(firmado!, ella.url()).toString())).status()).toBe(200);
    });
  } finally {
    await suya.close();
    await actualizar("platform_settings", { key: "eq.mentor_contrafirmante" }, { value: quien.value });
    await c.limpiar();
  }
});

test("sin plantilla del Acuerdo, la propuesta lo dice y la firma se anota como siempre", async ({ page }) => {
  const c = await preseleccionadaQueEntra("SinTexto");
  try {
    await entrarComo(page, USUARIOS.admin, `/cartera/${c.slug}/programa`);
    await page.locator("#asistente-hoja").getByRole("button", { name: "Generar la hoja de ruta" }).click();
    await expect.poll(async () => (await consultar("roadmap_stages", { company_id: `eq.${c.compania}` }, "id")).length).toBe(4);
    const a = await insertar<{ id: string }>("annexes", { company_id: c.compania, version: 1, duration_months: 12, committed_hours: 120, equity_pct: 3 });
    await actualizar("annexes", { id: `eq.${a.id}` }, { status: "propuesto", firmantes: [{ nombre: c.persona, calidad: "personal" }] });

    await page.context().clearCookies();
    await entrarComo(page, c.correo, "/proyecto/programa");
    const propuesta = page.locator("#propuesta");
    await expect(propuesta.getByText(/te las envía aparte/)).toBeVisible();
    await expect(propuesta.getByRole("link", { name: "Descargar el Acuerdo en PDF" })).toHaveCount(0);
    await propuesta.getByRole("button", { name: "Aceptar la propuesta" }).click();
    await expect(propuesta.getByText(/te escribe para firmarla/)).toBeVisible();
    await expect(propuesta.getByRole("button", { name: "Firmar el Acuerdo" })).toHaveCount(0);

    await page.context().clearCookies();
    await entrarComo(page, USUARIOS.admin, `/cartera/${c.slug}/programa`);
    await expect(page.getByText("Firmar el Acuerdo y el Anexo", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Contrafirmar el Acuerdo" })).toHaveCount(0);
  } finally {
    await c.limpiar();
  }
});

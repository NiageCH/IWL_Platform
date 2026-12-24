import { expect, test } from "@playwright/test";
import { USUARIOS, consultar, entrarComo } from "./entrada";
import { aceptarNda, conConvocatoria, limpiar, presentar } from "./candidata-flujo";

/**
 * Lo que adjunta una candidata, desde el Embudo (REVISION, 23 dic).
 *
 * Una candidata se presenta con un PDF y dirección lo abre desde su ficha:
 * en «Lo que ha adjuntado» y desde el nombre de la prueba en el filtro. Al
 * abrirlo queda en «Qué ha pasado» quién lo abrió. En el Embudo, el NDA va
 * como dato de la fila y no como paso, y la que no ha enviado va aparte.
 */

test("una candidata se presenta con un PDF y dirección lo abre desde el Embudo", async ({ page, context }) => {
  const correo = `e2e.adjuntos.${Date.now()}.${test.info().project.name}@ejemplo.test`;
  const startup = `Adjunta Prueba ${Date.now()}`;
  const sinEnviarCorreo = `e2e.sinenviar.${Date.now()}.${test.info().project.name}@ejemplo.test`;
  const sinEnviar = `Sin Enviar ${Date.now()}`;

  await conConvocatoria(async () => {
    try {
      // Una que acepta el NDA y no envía nada
      await aceptarNda(page, sinEnviar, sinEnviarCorreo);
      await context.clearCookies();

      // Y otra que se presenta con su prueba en PDF
      await aceptarNda(page, startup, correo);
      await presentar(page, { estadio: "mvp_sin_piloto", socios: [["Alba", "100", true]] });
      await page.getByRole("button", { name: "Enviar la candidatura" }).click();
      await expect(page.getByRole("heading", { name: startup, exact: true })).toBeVisible({ timeout: 15_000 });
      const [c] = await consultar<{ id: string }>("candidaturas", { contacto_email: `eq.${correo}` }, "id");
      await context.clearCookies();

      // El Embudo: la que no envió va fuera del recorrido, en su línea
      await entrarComo(page, USUARIOS.admin, "/embudo");
      await expect(page.getByText("Dónde está cada una ahora.")).toBeVisible();
      // El recorrido de los dos comités, sin el NDA como paso: de Presentada a Seleccionada
      const recorrido = page.locator("ol").filter({ hasText: "Presentada" }).first();
      await expect(recorrido).toHaveText(
        /^Presentada\d+En revisión\d+Reunión\d+Comité de preselección\d+Preseleccionada\d+Comité de selección\d+Propuesta de Acuerdo\d+Seleccionada\d+$/,
      );
      const fuera = page.locator("[data-sin-enviar]");
      await expect(fuera.locator("summary")).toContainText(/ha(n)? aceptado el NDA y no ha(n)? enviado la candidatura/);
      await fuera.locator("summary").click();
      await expect(fuera.getByRole("link", { name: sinEnviar })).toBeVisible();
      // Y no está entre las abiertas
      await expect(page.locator("li.fila-enlace").filter({ hasText: sinEnviar })).toHaveCount(0);

      // La que sí envió, con su NDA como dato de la fila (en escritorio ancho)
      const fila = page.locator("li.fila-enlace").filter({ hasText: startup });
      await expect(fila).toBeVisible();
      if ((page.viewportSize()?.width ?? 0) >= 1024) {
        await expect(fila.getByText(/NDA aceptado el/)).toBeVisible();
      }

      // La ficha: lo que ha adjuntado, con lo que hace falta para decidir
      await page.goto(`/embudo/${c.id}`);
      await expect(page.getByText(/NDA aceptado el/).first()).toBeVisible();
      const adjuntos = page.locator("#adjuntos");
      await expect(adjuntos.getByText("prueba-mvp.pdf")).toBeVisible();
      await expect(adjuntos.getByText(/Prueba del estadio · PDF · .*KB/)).toBeVisible();

      /*
       * Abrir: una pestaña nueva que va al documento, con dirección firmada
       * y de vida corta. Se espera la petición y no la dirección de la
       * pestaña: Chromium sin ventana descarga los PDF en vez de enseñarlos,
       * y la pestaña se queda en blanco aunque todo haya ido bien.
       */
      const alDocumento = (r: { url(): string }) => /\/storage\/v1\/object\/sign\/candidaturas\/.+prueba-mvp\.pdf\?token=/.test(r.url());
      const [pestana] = await Promise.all([
        context.waitForEvent("page"),
        context.waitForEvent("request", alDocumento),
        adjuntos.getByRole("button", { name: "Abrir" }).click(),
      ]);
      await pestana.close();

      // Queda constancia de quién lo abrió
      const historia = page.locator("li").filter({ hasText: "Documento abierto" });
      await expect(historia.filter({ hasText: /abrió «Prueba del estadio · prueba-mvp\.pdf»/ })).toHaveCount(1, { timeout: 15_000 });

      // Y desde el filtro, donde se decide si pasa
      const [otra] = await Promise.all([
        context.waitForEvent("page"),
        context.waitForEvent("request", alDocumento),
        page.locator("#filtro").getByRole("button", { name: "prueba-mvp.pdf" }).click(),
      ]);
      await otra.close();
      await expect(historia).toHaveCount(2, { timeout: 15_000 });
    } finally {
      await limpiar(correo);
      await limpiar(sinEnviarCorreo);
    }
  });
});

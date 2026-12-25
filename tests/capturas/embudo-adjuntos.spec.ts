import { test } from "@playwright/test";
import { USUARIOS, actualizar, consultar, entrarComo } from "../e2e/entrada";
import { aceptarNda, conConvocatoria, limpiar, presentar } from "../e2e/candidata-flujo";

/**
 * El Embudo sin el NDA como paso y los adjuntos de la candidatura
 * (REVISION, 23 dic). Tres candidatas creadas por el camino de verdad: una
 * sin enviar, otra en revisión y otra preseleccionada. Del Embudo, la pantalla
 * entera; de la ficha, el bloque «Lo que ha adjuntado» y el filtro. Se
 * borran al acabar.
 */

const DIR = "docs/constancia";

test("embudo y adjuntos de la candidatura", async ({ page, context }, info) => {
  const sello = `${Date.now()}.${info.project.name}`;
  const correos = {
    sinEnviar: `captura.sinenviar.${sello}@ejemplo.test`,
    revision: `captura.revision.${sello}@ejemplo.test`,
    entrada: `captura.entrada.${sello}@ejemplo.test`,
  };

  await conConvocatoria(async () => {
    try {
      await aceptarNda(page, "Nube Clara", correos.sinEnviar);
      await context.clearCookies();

      for (const [clave, nombre] of [["revision", "Lumen Salud"], ["entrada", "Brío Robotics"]] as const) {
        await aceptarNda(page, nombre, correos[clave]);
        await presentar(page, { estadio: "mvp_sin_piloto", socios: [["Alba", "100", true]] });
        await page.getByRole("button", { name: "Enviar la candidatura" }).click();
        await page.getByRole("heading", { name: nombre, exact: true }).waitFor({ timeout: 15_000 });
        await context.clearCookies();
      }
      await actualizar("candidaturas", { contacto_email: `eq.${correos.revision}` }, { estado: "en_revision" });
      // Preseleccionada sin pasar por el acta: para la captura basta con el paso
      await actualizar("candidaturas", { contacto_email: `eq.${correos.entrada}` }, { estado: "preseleccionada" });

      await entrarComo(page, USUARIOS.admin, "/embudo");
      await page.locator("[data-sin-enviar] summary").click();
      await page.screenshot({ path: `${DIR}/embudo-recorrido-${info.project.name}.png`, fullPage: true });

      const [c] = await consultar<{ id: string }>("candidaturas", { contacto_email: `eq.${correos.revision}` }, "id");
      await page.goto(`/embudo/${c.id}`);
      await page.locator("#adjuntos").screenshot({ path: `${DIR}/embudo-adjuntos-${info.project.name}.png` });
      await page.locator("#filtro").screenshot({ path: `${DIR}/embudo-filtro-${info.project.name}.png` });
      await page.locator("header").first().screenshot({ path: `${DIR}/embudo-ficha-cabecera-${info.project.name}.png` });
    } finally {
      for (const correo of Object.values(correos)) await limpiar(correo);
    }
  });
});

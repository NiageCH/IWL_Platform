import { expect, type Page } from "@playwright/test";
import { actualizar, borrar, consultar, quitarFicheros } from "./entrada";

/**
 * Presentarse como lo hace una candidata, para las pruebas y las capturas:
 * el NDA con su casilla y después el proyecto. Sacado de
 * `presentarse.spec.ts` para usarlo también con los adjuntos (REVISION,
 * 23 dic).
 *
 * La convocatoria es configuración compartida: `conConvocatoria` la abre y
 * la deja como estaba. `limpiar` borra las candidaturas de un correo con
 * sus ficheros.
 */

export const COHORTE = "00000000-0000-0000-0003-000000000001";

export async function conConvocatoria<T>(hacer: () => Promise<T>): Promise<T> {
  const [antes] = await consultar<{ convocatoria_abierta: boolean; convocatoria_cierra: string | null }>(
    "cohorts",
    { id: `eq.${COHORTE}` },
    "convocatoria_abierta,convocatoria_cierra",
  );
  await actualizar("cohorts", { id: `eq.${COHORTE}` }, { convocatoria_abierta: true, convocatoria_cierra: null });
  try {
    return await hacer();
  } finally {
    await actualizar("cohorts", { id: `eq.${COHORTE}` }, antes);
  }
}

export async function limpiar(correo: string) {
  const filas = await consultar<{ id: string }>("candidaturas", { contacto_email: `eq.${correo}` }, "id");
  for (const f of filas) {
    await quitarFicheros("candidaturas", f.id);
    await borrar("candidaturas", { id: f.id });
  }
}

/** El primer paso: sus datos, el NDA completado con ellos y la casilla */
export async function aceptarNda(page: Page, startup: string, correo: string) {
  await page.goto("/presentarse");
  await page.locator('input[name="startup"]').fill(startup);
  await page.locator('input[name="nombre"]').fill("Alba");
  await page.locator('input[name="apellidos"]').fill("Prueba Presentada");
  await page.locator('input[name="correo"]').fill(correo);
  await page.locator('select[name="como"]').selectOption("persona");
  await page.locator('input[name="documento"]').fill("00000000T");
  await page.locator('input[name="domicilio"]').fill("Calle de Prueba 1, Málaga");
  // El texto se completa mientras escribe: lo que lee es lo que acepta
  await expect(page.getByRole("region", { name: /Texto del NDA/ }).or(page.getByLabel(/Texto del NDA/))).toContainText(startup);
  // Dudas, antes de aceptarlo: el NDA no se comenta en la plataforma
  await expect(page.getByRole("link", { name: "iwl@inceptionwlab.es" })).toHaveAttribute("href", "mailto:iwl@inceptionwlab.es");
  await page.getByLabel("He leído el NDA y lo acepto.").check();
  await page.getByRole("button", { name: "Aceptar el NDA y seguir" }).click();
  await expect(page).toHaveURL(/\/candidatura\/[A-Za-z0-9_-]+$/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { name: `Presenta ${startup}` })).toBeVisible();
}

/** El segundo: el proyecto, con sus socios */
export async function presentar(
  page: Page,
  { estadio, sector = "HealthTech", socios }: { estadio: string; sector?: string; socios: Array<[string, string, boolean]> },
) {
  await page.locator('textarea[name="one_liner"]').fill("Seguimiento de pacientes crónicos desde casa.");
  await page.locator('select[name="sector"]').selectOption(sector);
  if (sector === "Otro") await page.locator('input[name="sector_otro"]').fill("FinTech");
  await page.locator('select[name="estadio"]').selectOption(estadio);
  for (let i = 0; i < socios.length; i++) {
    if (i > 0) await page.getByRole("button", { name: "Añadir otro socio" }).click();
    const [nombre, pct, mujer] = socios[i];
    await page.locator('input[name="socio_nombre"]').nth(i).fill(nombre);
    await page.locator('input[name="socio_pct"]').nth(i).fill(pct);
    const casilla = page.getByRole("checkbox", { name: "Es mujer" }).nth(i);
    if (mujer) await casilla.check();
    else await casilla.uncheck();
  }
  if (estadio !== "idea") {
    await page.locator('input[name="prueba"]').setInputFiles({
      name: "prueba-mvp.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4 prueba del estadio"),
    });
  }
}


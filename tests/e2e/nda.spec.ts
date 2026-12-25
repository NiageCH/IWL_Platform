import { expect, test } from "@playwright/test";
import { USUARIOS, borrar, consultar, entrarComo, insertar, vaciarCarpeta } from "./entrada";

/**
 * El NDA en la ficha de una candidatura. Aceptarlo es de quien se presenta
 * y se prueba en `presentarse.spec.ts`; aquí, lo que ve IWL después y lo
 * que hace dirección si el PDF no llegó a generarse.
 */

const COHORTE = "00000000-0000-0000-0003-000000000001";

test("la ficha dice cuándo aceptó el NDA, y dirección genera el PDF si falta", async ({ page }) => {
  const sello = Date.now();
  const c = await insertar<{ id: string }>("candidaturas", {
    cohort_id: COHORTE,
    nombre: `NDA Prueba ${sello}`,
    contacto_nombre: "Alba",
    contacto_apellidos: "Prueba",
    contacto_email: `e2e.nda.${sello}@ejemplo.test`,
    estado: "en_revision",
  });
  try {
    await insertar("nda_firmas", {
      candidatura_id: c.id,
      modo: "casilla",
      firmante_nombre: "Alba Prueba",
      firmante_correo: `e2e.nda.${sello}@ejemplo.test`,
      firmado_at: "2026-12-01T10:00:00Z",
      texto_version: "1",
      texto_firmado: "# Acuerdo de prueba\n\nTexto de prueba, que no es un NDA.",
      texto_hash: "a".repeat(64),
    });
    await entrarComo(page, USUARIOS.admin, `/embudo/${c.id}`);
    const bloque = page.locator("#nda");
    await expect(bloque.getByText("Aceptado", { exact: true })).toBeVisible();
    await expect(bloque.getByText(/Aceptado con la casilla por Alba Prueba, al presentarse, el 01 dic 2026/)).toBeVisible();
    // Lo del proceso anterior ya no está
    await expect(bloque.getByText("Se firmó fuera de la plataforma")).toHaveCount(0);
    await expect(bloque.getByRole("button", { name: "Firmar por IWL" })).toHaveCount(0);

    await bloque.getByRole("button", { name: "Generar el PDF otra vez" }).click();
    // El acuse es la pantalla cambiada: ya se puede abrir
    await expect(bloque.getByRole("button", { name: "Generar el PDF otra vez" })).toHaveCount(0);
    const docs = await consultar<{ nombre: string }>("candidatura_documentos", { candidatura_id: `eq.${c.id}` }, "nombre");
    expect(docs.map((d) => d.nombre)).toEqual(["NDA aceptado.pdf"]);
  } finally {
    await vaciarCarpeta("candidaturas", c.id);
    await borrar("candidaturas", { id: c.id });
  }
});

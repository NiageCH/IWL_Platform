import { expect, test, type Page } from "@playwright/test";
import {
  USUARIOS,
  actualizar,
  borrar,
  COMPANIAS,
  borrarCuenta,
  conModoPruebas,
  consultar,
  crearCuenta,
  entrarComo,
  insertar,
  preseleccionar,
} from "./entrada";

/**
 * El estado del acceso, a la vista (REVISION, 28 dic).
 *
 * Luciana creó una cuenta y no vio nada: en el bloque del Acuerdo, crearla
 * volvía falsa la condición que envolvía el formulario, y el mensaje se iba
 * con él. Se comprueba en los dos sitios que tienen el botón, sin recargar,
 * y que la línea sigue después de recargar.
 */

const COHORTE = "00000000-0000-0000-0003-000000000001";

async function conPreseleccionada(hacer: (d: { id: string; slug: string; correo: string }) => Promise<void>) {
  const sello = `${Date.now()}${test.info().project.name}`;
  const correo = `e2e.estado.${sello}@ejemplo.test`;
  const c = await insertar<{ id: string }>("candidaturas", {
    cohort_id: COHORTE,
    nombre: `Estado Acceso ${sello}`,
    contacto_nombre: "Alba",
    contacto_apellidos: "Prueba",
    contacto_email: correo,
    estado: "preseleccionada",
    estado_verificado: "idea",
    situacion_societaria: "sin_constituir",
  });
  let compania: string | null = null;
  try {
    const r = await preseleccionar(c.id);
    compania = r.compania;
    await hacer({ id: c.id, slug: r.slug, correo });
  } finally {
    await borrar("candidaturas", { id: c.id });
    if (compania) await borrar("companies", { id: compania });
    if ((await consultar("profiles", { email: `eq.${correo}` }, "id")).length) await borrarCuenta(correo);
  }
}

const crear = (page: Page) => page.getByRole("button", { name: "Crear su cuenta y enviar el acceso" });
const linea = (page: Page) => page.locator("[data-acceso]");
const enviado = (correo: string) =>
  new RegExp(`Acceso enviado el \\d{1,2} \\S+ a las \\d{2}:\\d{2} a ${correo.replaceAll(".", "\\.")}`);

test("en la ficha, crear la cuenta deja a la vista cómo quedó su acceso", async ({ page }) => {
  await conPreseleccionada(async ({ id, correo }) => {
    await entrarComo(page, USUARIOS.admin, `/embudo/${id}`);
    await expect(linea(page)).toHaveCount(0);
    await crear(page).click();

    await expect(linea(page)).toContainText(enviado(correo));
    await expect(linea(page).getByText("Enviado", { exact: true })).toBeVisible();
    await expect(linea(page)).toContainText(/Tiene cuenta desde el .* · todavía no ha entrado · no ha elegido su contraseña/);
    await expect(page.getByText(`Acceso enviado a ${correo}, con un enlace`)).toBeVisible();
    // Y en el alta paso a paso, lo mismo
    await expect(page.locator("ol li").filter({ hasText: "Cuenta creada" })).toContainText(enviado(correo));

    await page.reload();
    await expect(linea(page)).toContainText(enviado(correo));

    // Si el proveedor falla, el porqué y «Reintentar» ahí mismo
    await actualizar(
      "correos",
      { candidatura_id: `eq.${id}` },
      { estado: "sin_enviar", error: "El proveedor no respondió.", enviado_at: null },
    );
    await page.reload();
    await expect(linea(page)).toContainText("No ha salido: El proveedor no respondió");
    await linea(page).getByRole("button", { name: "Reintentar" }).click();
    await expect(linea(page).getByText("Enviado", { exact: true })).toBeVisible({ timeout: 15_000 });
  });
});

test("en el bloque del Acuerdo, el mensaje y el estado se quedan al crear la cuenta", async ({ page }) => {
  await conPreseleccionada(async ({ slug, correo }) => {
    await entrarComo(page, USUARIOS.admin, `/cartera/${slug}/programa`);
    await page.getByRole("button", { name: "Abrir el Anexo" }).click();
    await crear(page).click();

    await expect(linea(page)).toContainText(enviado(correo));
    await expect(page.getByText(`Acceso enviado a ${correo}, con un enlace`)).toBeVisible();
    await expect(page.getByText(/ella tiene que tener cuenta/)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Volver a enviar el acceso" })).toBeVisible();
  });
});

test("retenido por el modo pruebas: se lee, y dirección saca el enlace para dárselo", async ({ page, browser }) => {
  await conModoPruebas(() =>
    conPreseleccionada(async ({ id, correo }) => {
      await entrarComo(page, USUARIOS.admin, `/embudo/${id}`);
      await crear(page).click();
      await expect(linea(page).getByText("Retenido por el modo pruebas")).toBeVisible();
      await expect(linea(page)).not.toContainText("Acceso enviado");
      await linea(page).getByText("Ver el correo").click();
      await expect(linea(page).getByText(`Tu usuario es ${correo}`, { exact: false })).toBeVisible();

      await linea(page).getByRole("button", { name: "Sacar el enlace para copiarlo" }).click();
      const enlace = linea(page).getByLabel("Su enlace de acceso");
      await expect(enlace).toHaveText(/^http\S+\/auth\/v1\/verify/);
      await expect(linea(page).getByRole("button", { name: "Copiar", exact: true })).toBeVisible();
      await expect(page.getByText("Se sacó su enlace de acceso").first()).toBeVisible();
      // Retenido de verdad: a su buzón no ha llegado nada
      const base = process.env.MAILPIT_URL || "http://127.0.0.1:54324";
      const buzon = await (await fetch(`${base}/api/v1/search?query=${encodeURIComponent(`to:"${correo}"`)}`)).json();
      expect(buzon.messages).toHaveLength(0);

      // El enlace sirve: la lleva a elegir su contraseña
      const suyo = await browser.newContext();
      try {
        const ella = await suyo.newPage();
        // Vuelve a la dirección pública, no al servidor de las pruebas: se le cambia el destino
        const url = new URL((await enlace.textContent())!);
        const vuelta = new URL(url.searchParams.get("redirect_to")!);
        url.searchParams.set("redirect_to", `${process.env.BASE_URL ?? "http://localhost:3100"}${vuelta.pathname}${vuelta.search}`);
        const salto = await fetch(url, { redirect: "manual" });
        await ella.goto(salto.headers.get("location")!);
        await expect(ella).toHaveURL(/\/cambiar-contrasena/, { timeout: 15_000 });
      } finally {
        await suyo.close();
      }

      // El equipo ve el estado, pero el enlace es de dirección
      await page.getByRole("button", { name: "Salir" }).first().click();
      await page.waitForURL(/\/entrar/);
      await entrarComo(page, USUARIOS.equipoIwl, `/embudo/${id}`);
      await expect(linea(page).getByText("Retenido por el modo pruebas")).toBeVisible();
      await expect(linea(page).getByRole("button", { name: /Sacar el enlace/ })).toHaveCount(0);
    }),
  );
});

/**
 * Lo que había en producción (28 dic): el correo de la preseleccionada ya
 * era el de una fundadora, con su contraseña elegida. No hay cuenta que
 * crear, pero sí que enlazar, y también tiene que quedar a la vista.
 */
for (const sitio of ["la ficha", "el bloque del Acuerdo"]) {
  test(`si su correo ya tenía cuenta de fundadora, se enlaza y se ve, desde ${sitio}`, async ({ page }) => {
    await conPreseleccionada(async ({ id, slug, correo }) => {
      const cuenta = await crearCuenta(correo);
      await actualizar(
        "profiles",
        { id: `eq.${cuenta}` },
        { role: "fundadora", full_name: "Alba", contrasena_cambiada_at: new Date().toISOString() },
      );
      await insertar("company_members", { company_id: COMPANIAS.vega, profile_id: cuenta, member_role: "fundadora" });

      if (sitio === "la ficha") await entrarComo(page, USUARIOS.admin, `/embudo/${id}`);
      else {
        await entrarComo(page, USUARIOS.admin, `/cartera/${slug}/programa`);
        await page.getByRole("button", { name: "Abrir el Anexo" }).click();
      }
      await crear(page).click();
      await expect(linea(page)).toContainText(enviado(correo));
      await expect(linea(page)).toContainText("eligió su contraseña");
      await page.reload();
      await expect(linea(page)).toContainText(enviado(correo));
    });
  });
}

test("si no se puede, dice por qué y queda en «Qué ha pasado»", async ({ page }) => {
  await conPreseleccionada(async ({ id, correo }) => {
    // Su cuenta ya está en otra candidatura
    const cuenta = await crearCuenta(correo);
    const otra = await insertar<{ id: string }>("candidaturas", {
      cohort_id: COHORTE,
      nombre: "Otra con la misma cuenta",
      contacto_nombre: "Alba",
      contacto_email: `otra.${correo}`,
      profile_id: cuenta,
    });
    try {
      await entrarComo(page, USUARIOS.admin, `/embudo/${id}`);
      await crear(page).click();
      await expect(page.getByText("No se le ha enviado: la cuenta de ese correo ya está en otra candidatura", { exact: false })).toBeVisible();
      await expect(page.getByText("No se le ha podido enviar el acceso").first()).toBeVisible();
    } finally {
      await borrar("candidaturas", { id: otra.id });
    }
  });
});

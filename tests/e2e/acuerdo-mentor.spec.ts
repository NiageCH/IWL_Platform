import { expect, test, type Page } from "@playwright/test";
import { COMPANIAS, USUARIOS, accionPersona, actualizar, borrar, borrarCuenta, conModoPruebas, consultar, correosRecibidos, crearCuenta, entrarComo, insertar } from "./entrada";

/**
 * El alta de un mentor, de punta a punta: la cuenta, su Acuerdo, la
 * contrafirma y sus documentos (REVISION, 28 dic). Con uno recién creado,
 * que es quien ve el estado inicial.
 */

const idDe = async (correo: string) => (await consultar<{ id: string }>("profiles", { email: `eq.${correo}` }, "id"))[0].id;

/** La contrafirma, puesta en la dirección de prueba y dejada como estaba */
async function firmandoAdmin(hacer: () => Promise<void>) {
  const [antes] = await consultar<{ value: unknown }>("platform_settings", { key: "eq.mentor_contrafirmante" }, "value");
  await actualizar("platform_settings", { key: "eq.mentor_contrafirmante" }, {
    value: { profile_id: await idDe(USUARIOS.admin), nombre: "Quien firma por IWL", cargo: "Administradora" },
  });
  try {
    await hacer();
  } finally {
    await actualizar("platform_settings", { key: "eq.mentor_contrafirmante" }, { value: antes.value });
  }
}

async function limpiar(correo: string) {
  const [p] = await consultar<{ id: string }>("profiles", { email: `eq.${correo}` }, "id");
  if (!p) return;
  await borrar("correos", { profile_id: p.id });
  await borrarCuenta(correo);
}

async function rellenar(page: Page) {
  await page.getByLabel("Tu DNI, NIE o pasaporte").fill("00000000T");
  await page.getByLabel("Teléfono").fill("600 000 000");
  await page.getByLabel("Domicilio").fill("Calle de Prueba 1, 29001 Málaga");
  await page.getByLabel("Trayectoria profesional").fill("Quince años en desarrollo de producto sanitario.");
  await page.getByLabel("Áreas de especialización").fill("Producto, regulación sanitaria");
  await page.getByRole("checkbox", { name: "HealthTech" }).check();
  await page.getByLabel("Disponibilidad").fill("Dos tardes por semana");
  await page.getByLabel("Relaciones que declaras").fill("Ninguna");
}

test("de la invitación a las dos firmas, con sus documentos", async ({ page }) => {
  test.setTimeout(120_000);
  const correo = `e2e.mentor.${Date.now()}@iwl.test`;
  try {
    await firmandoAdmin(async () => {
      // El alta
      await entrarComo(page, USUARIOS.admin, "/admin/personas");
      await page.getByRole("button", { name: "Dar de alta a un mentor" }).click();
      const panel = page.getByRole("dialog");
      await panel.getByLabel("Nombre").fill("Mar");
      await panel.getByLabel("Apellidos").fill("Prueba Dos");
      await panel.getByLabel("Correo").fill(correo);
      await panel.getByRole("button", { name: "Dar de alta y enviar el acceso" }).click();
      await expect(panel.getByText(`Le ha salido un correo a ${correo}`, { exact: false })).toBeVisible();
      await panel.getByRole("button", { name: "Cerrar" }).click();
      const fila = page.locator("li").filter({ hasText: correo });
      await expect(fila.getByText("Invitado · Acuerdo pendiente")).toBeVisible();
      const [mail] = await correosRecibidos(correo);
      expect(mail.asunto).toBe("Tu cuenta de mentor en Inception Woman Lab");
      expect(mail.texto).toContain(`Tu usuario es ${correo}`);

      // Y todavía no se le puede asignar nada
      await expect((await accionPersona(page, correo, "Sus proyectos")).getByText(/No se le puede asignar ninguna compañía/)).toBeVisible();
      const id = await idDe(correo);

      // Entra, elige su contraseña, y solo ve su Acuerdo, pida lo que pida
      await page.context().clearCookies();
      await entrarComo(page, correo);
      await expect(page).toHaveURL(/\/cambiar-contrasena/);
      await page.getByLabel("Nueva contraseña", { exact: true }).fill("la-del-mentor-de-prueba-1");
      await page.getByLabel("Otra vez", { exact: true }).fill("la-del-mentor-de-prueba-1");
      await page.getByRole("button", { name: "Guardar y entrar" }).click();
      await expect(page).toHaveURL(/\/tu-acuerdo$/);
      await expect(page.getByRole("heading", { name: "Tu Acuerdo de colaboración con IWL" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Cartera" })).toHaveCount(0);
      for (const ruta of ["/cartera", "/cartera/marea-clinica", "/guia", "/perfil"]) {
        await page.goto(ruta);
        await expect(page).toHaveURL(/\/tu-acuerdo$/);
      }

      // Completa, lee y firma
      const firmar = page.getByRole("button", { name: "Firmar el Acuerdo" });
      await expect(firmar).toBeDisabled();
      await rellenar(page);
      const texto = page.getByLabel(/^Texto de el Acuerdo/);
      await expect(texto).toContainText("Mar Prueba Dos");
      await expect(texto).toContainText("Dos tardes por semana");
      await expect(texto).not.toContainText("{{");
      await expect(page.getByRole("link", { name: "iwl@inceptionwlab.es" })).toBeVisible();
      await page.getByRole("checkbox", { name: /He leído el Acuerdo/ }).check();
      await firmar.click();
      await expect(page.getByText("Ya lo has firmado. Falta la firma de IWL", { exact: false })).toBeVisible();
      await expect(firmar).toBeHidden();
      await page.goto("/cartera");
      await expect(page).toHaveURL(/\/tu-acuerdo$/);

      // La contrafirma, desde su aviso
      await page.context().clearCookies();
      await entrarComo(page, USUARIOS.admin, "/cartera");
      const aviso = page.locator('[data-aviso="mentor_por_contrafirmar"]').filter({ hasText: "Contrafirma el Acuerdo de mentor de Mar Prueba Dos" });
      await aviso.getByRole("link", { name: "Contrafirmar" }).click();
      await expect(page).toHaveURL(new RegExp(`/admin/personas/${id}`));
      const franja = page.locator("[data-franja-aviso]");
      await expect(franja).toContainText("contrafirmar el Acuerdo de mentor de Mar Prueba Dos");
      await franja.getByRole("button", { name: "Contrafirmar" }).click();
      await expect(page.locator("#acuerdo-mentor").getByText("Firmado por las dos partes").first()).toBeVisible();
      await expect(franja).toContainText("Hecho.");
      await expect(page.locator("#acuerdo-mentor").getByText(/Por IWL, Quien firma por IWL, el/)).toBeVisible();
      expect((await correosRecibidos(correo, { esperar: 2 })).map((c) => c.asunto)).toContain("Tu Acuerdo de colaboración con IWL está firmado");

      // Ya entra, y tiene su PDF en Mi cuenta
      await page.context().clearCookies();
      await entrarComo(page, correo);
      await expect(page).toHaveURL(/\/cartera$/);
      await page.goto("/perfil");
      const enlace = page.locator("#documentos").getByRole("link", { name: /^Abrir en PDF/ });
      const pdf = await page.request.get((await enlace.getAttribute("href"))!);
      expect(pdf.headers()["content-type"]).toBe("application/pdf");

      // Cambia su perfil: Anexo I nuevo, y mientras tanto vale el firmado
      await page.getByText("Cambiar los datos de mi Anexo I").click();
      await page.getByLabel("Disponibilidad").fill("Un día por semana");
      await page.getByRole("checkbox", { name: /He leído el Anexo I/ }).check();
      await page.getByRole("button", { name: "Firmar el Anexo I nuevo" }).click();
      await expect(page.getByText(/Has firmado un Anexo I nuevo y falta la firma de IWL/)).toBeVisible();
      await expect(page.locator('[data-documento-mentor="acuerdo"]').getByText("Firmado por las dos partes")).toBeVisible();
      await page.goto("/cartera");
      await expect(page).toHaveURL(/\/cartera$/);
    });
  } finally {
    await limpiar(correo);
  }
});

test("en modo pruebas, el correo del mentor se queda retenido y su ficha lo dice", async ({ page }) => {
  const correo = `e2e.mentor.ret.${Date.now()}@ejemplo.test`;
  try {
    await conModoPruebas(async () => {
      await entrarComo(page, USUARIOS.admin, "/admin/personas");
      await page.getByRole("button", { name: "Dar de alta a un mentor" }).click();
      const panel = page.getByRole("dialog");
      await panel.getByLabel("Nombre").fill("Retenido");
      await panel.getByLabel("Apellidos").fill("De Prueba");
      await panel.getByLabel("Correo").fill(correo);
      await panel.getByRole("button", { name: "Dar de alta y enviar el acceso" }).click();
      await expect(panel.getByText(/retenido por el modo pruebas/)).toBeVisible();
      await page.goto(`/admin/personas/${await idDe(correo)}`);
      await expect(page.locator('[data-acceso="retenido"]').getByText("Retenido por el modo pruebas")).toBeVisible();
    });
  } finally {
    await limpiar(correo);
  }
});

test("quien ya acompañaba a una compañía tiene su plazo, y pasado, solo el Acuerdo", async ({ page }) => {
  const correo = `e2e.mentor.antes.${Date.now()}@iwl.test`;
  const { default: postgres } = await import("postgres");
  const sql = postgres(process.env.SUPABASE_DB_URL || "postgresql://postgres:postgres@127.0.0.1:54322/postgres", { max: 1, onnotice: () => {} });
  let aviso = "";
  try {
    const id = await crearCuenta(correo);
    await actualizar("profiles", { id: `eq.${id}` }, { role: "mentor", full_name: "De", last_name: "Antes" });
    // Su asignación es de antes de la regla: la base ya no deja crearla
    await sql.begin(async (tx) => {
      await tx`set local session_replication_role = replica`;
      await tx`insert into company_members (company_id, profile_id, member_role) values (${COMPANIAS.marea}, ${id}, 'mentor_secundario')`;
    });
    await insertar("mentor_margenes", { profile_id: id, hasta: new Date(Date.now() + 5 * 864e5).toISOString() });
    aviso = (await insertar<{ id: string }>("avisos", { tipo: "mentores_sin_acuerdo" })).id;

    await entrarComo(page, USUARIOS.admin, "/cartera");
    await page.locator('[data-aviso="mentores_sin_acuerdo"]').getByRole("link", { name: "Ver quiénes" }).click();
    const lista = page.locator("#mentores-sin-acuerdo");
    await expect(lista.locator("li").filter({ hasText: "De Antes" })).toContainText("Marea Clínica");

    await page.context().clearCookies();
    await entrarComo(page, correo);
    await expect(page).toHaveURL(/\/tu-acuerdo$/);
    await page.getByRole("link", { name: "Ir a mis compañías" }).click();
    await expect(page).toHaveURL(/\/cartera$/);
    await expect(page.locator("[data-franja-acuerdo]")).toContainText("Tienes hasta el");
    await expect(page.getByText("Marea Clínica").first()).toBeVisible();

    await actualizar("mentor_margenes", { profile_id: `eq.${id}` }, { hasta: new Date(Date.now() - 1000).toISOString() });
    await page.goto("/cartera/marea-clinica");
    await expect(page).toHaveURL(/\/tu-acuerdo$/);
  } finally {
    await sql.end();
    if (aviso) await borrar("avisos", { id: aviso });
    await limpiar(correo);
  }
});

test("la plantilla del Acuerdo de mentor se valida antes de guardarla", async ({ page }) => {
  await entrarComo(page, USUARIOS.admin, "/admin/programa");
  const bloque = page.locator("#acuerdo-mentor");
  await expect(bloque.getByText("Lista: no le queda ningún hueco sin marcador.")).toBeVisible();
  const campo = bloque.getByLabel("Texto del Acuerdo de mentor");
  await campo.fill(`# Acuerdo\n\n## 01 UNO\n\n{{inventado}} ${"relleno ".repeat(40)}`);
  await expect(bloque.getByText("«{{inventado}}» no es un marcador que la plataforma conozca").first()).toBeVisible();
  await bloque.getByRole("button", { name: "Guardar como versión nueva" }).click();
  await expect(bloque.getByText(/Falta el Anexo I/).first()).toBeVisible();
  await page.reload();
  await expect(campo).not.toHaveValue(/inventado/);
});

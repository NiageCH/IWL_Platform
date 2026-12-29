import { expect, test } from "@playwright/test";
import { USUARIOS, borrarCuenta, consultar, darGuiaPorVista, entrarComo, accionPersona } from "./entrada";

/**
 * Entrada con contraseña.
 *
 * Es la puerta principal desde que la plataforma sale a internet: el enlace
 * por correo obligaba a tener el envío montado antes de que nadie pudiera
 * entrar a mirar, y a que los correos fueran buzones de verdad.
 *
 * Lo que se prueba aquí es lo que pasa si algo de esto se rompe sin querer:
 * que no se pueda entrar con una contraseña que no es, que nadie se cree una
 * cuenta por su cuenta, y que quien entra pueda cambiar la suya.
 */

const CLAVE = "iwl-local-2026";

test("se entra con correo y contraseña", async ({ page }) => {
  // La guía de la primera vez la prueba `guia.spec.ts`
  await darGuiaPorVista(USUARIOS.fundadoraMarea);
  await page.goto("/entrar");

  await page.getByLabel("Correo").fill(USUARIOS.fundadoraMarea);
  await page.getByLabel("Contraseña", { exact: true }).fill(CLAVE);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();

  await expect(page).toHaveURL(/\/proyecto/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { name: "Marea Clínica" })).toBeVisible();
});

test("una contraseña que no es no dice si el correo existe", async ({ page }) => {
  await page.goto("/entrar");

  await page.getByLabel("Correo").fill(USUARIOS.fundadoraMarea);
  await page.getByLabel("Contraseña", { exact: true }).fill("esta-no-es-la-buena");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();

  /*
   * El mismo mensaje para un correo que no existe y para una contraseña
   * equivocada: distinguirlos le confirmaría a cualquiera qué direcciones
   * están dadas de alta.
   */
  await expect(page.getByText("El correo o la contraseña no son correctos.")).toBeVisible();
  await expect(page).toHaveURL(/\/entrar/);
});

test("tras entrar se vuelve a donde se iba", async ({ page }) => {
  await page.goto("/cartera");
  await expect(page).toHaveURL(/\/entrar\?siguiente=/);

  await page.getByLabel("Correo").fill(USUARIOS.admin);
  await page.getByLabel("Contraseña", { exact: true }).fill(CLAVE);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();

  await expect(page).toHaveURL(/\/cartera/, { timeout: 15_000 });
});

test("nadie se crea una cuenta por su cuenta", async ({ page }) => {
  await page.goto("/entrar");

  // No hay forma de registrarse en la pantalla
  await expect(page.getByText(/crear cuenta|reg[ií]strate|sign up/i)).toHaveCount(0);

  // Ni hay enlace para entrar sin contraseña: solo el de recuperarla
  await expect(page.getByRole("button", { name: /enlace para entrar/i })).toHaveCount(0);

  // Y pedir la recuperación para un correo no dado de alta tampoco crea nada
  const nadie = `nadie.${Date.now()}@ejemplo-inexistente.test`;
  await page.getByRole("button", { name: "¿Has olvidado tu contraseña?" }).click();
  await page.getByLabel("Correo").fill(nadie);
  await page.getByRole("button", { name: "Enviarme el enlace" }).click();
  await expect(page.getByText(/Si hay una cuenta con .* te hemos mandado un enlace/)).toBeVisible();
  expect(await consultar("profiles", { email: `eq.${nadie}` }, "id")).toEqual([]);
});

test("la dirección pone la contraseña al dar de alta y se enseña una vez", async ({
  page,
}) => {
  const correo = `alta.clave.${Date.now()}@iwl.test`;

  await entrarComo(page, USUARIOS.admin, "/admin/personas");
  await page.getByText("Dar de alta a una persona").click();

  const alta = page.locator("form", { has: page.locator('input[name="email"]') });
  await alta.locator('input[name="email"]').fill(correo);
  await alta.locator('input[name="full_name"]').fill("Alta con contraseña");
  await alta.locator('select[name="role"]').selectOption("revisor_niage");
  await alta.locator('input[name="password"]').fill("tres-palabras-y-42");
  await alta.getByRole("button", { name: "Dar de alta" }).click();

  // Se enseña para poder copiarla, y se avisa de que no se repite
  await expect(page.getByText(/tres-palabras-y-42/)).toBeVisible();
  await expect(page.getByText(/no se vuelve a enseñar/)).toBeVisible();
  await page.getByRole("button", { name: "Cerrar" }).click();

  // Y sirve para entrar
  /*
   * Salir ya lleva a `/entrar`: se espera a que llegue en vez de pedirlo
   * otra vez. Pedirlo aborta la navegación que acaba de empezar, y en
   * WebKit eso es un error, no un silencio como en Chromium.
   */
  await page.getByRole("button", { name: "Salir" }).click();
  await page.waitForURL(/\/entrar/);
  await page.getByLabel("Correo").fill(correo);
  await page.getByLabel("Contraseña", { exact: true }).fill("tres-palabras-y-42");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();

  await expect(page).not.toHaveURL(/\/entrar/);

  await borrarCuenta(correo);
});

test("sin contraseña se genera una y se enseña", async ({ page }) => {
  const correo = `alta.auto.${Date.now()}@iwl.test`;

  await entrarComo(page, USUARIOS.admin, "/admin/personas");
  await page.getByText("Dar de alta a una persona").click();

  const alta = page.locator("form", { has: page.locator('input[name="email"]') });
  await alta.locator('input[name="email"]').fill(correo);
  await alta.locator('input[name="full_name"]').fill("Alta sin contraseña");
  await alta.locator('select[name="role"]').selectOption("revisor_niage");
  await alta.getByRole("button", { name: "Dar de alta" }).click();

  // Tres palabras y un número, para poder dictarla por teléfono
  await expect(page.getByText(/Su contraseña es «[a-z]+-[a-z]+-[a-z]+-\d+»/)).toBeVisible();

  await borrarCuenta(correo);
});

test("la dirección restablece la contraseña de alguien que ya entró", async ({
  page,
}) => {
  /*
   * El camino que faltaba, y donde estaba el fallo: no dar de alta con
   * contraseña —eso ya se probaba— sino restablecérsela a quien lleva
   * tiempo dentro y se ha quedado fuera.
   *
   * El panel se cerraba solo al guardar y se llevaba el acuse y la
   * contraseña recién generada. Quedaba una cuenta con una contraseña que
   * no sabía nadie, y en pantalla parecía que no había pasado nada.
   */
  const correo = `reset.${Date.now()}@iwl.test`;

  await entrarComo(page, USUARIOS.admin, "/admin/personas");
  await page.getByText("Dar de alta a una persona").click();
  const alta = page.locator("form", { has: page.locator('input[name="email"]') });
  await alta.locator('input[name="email"]').fill(correo);
  await alta.locator('input[name="full_name"]').fill("Se queda fuera");
  await alta.locator('select[name="role"]').selectOption("revisor_niage");
  await alta.locator('input[name="password"]').fill("la-de-siempre-77");
  await alta.getByRole("button", { name: "Dar de alta" }).click();
  await expect(page.getByText(/la-de-siempre-77/)).toBeVisible();
  await page.getByRole("button", { name: "Cerrar" }).click();

  // Entra una vez: a partir de aquí ya no es un alta, es un restablecimiento
  /*
   * Salir ya lleva a `/entrar`: se espera a que llegue en vez de pedirlo
   * otra vez. Pedirlo aborta la navegación que acaba de empezar, y en
   * WebKit eso es un error, no un silencio como en Chromium.
   */
  await page.getByRole("button", { name: "Salir" }).click();
  await page.waitForURL(/\/entrar/);
  await page.getByLabel("Correo").fill(correo);
  await page.getByLabel("Contraseña", { exact: true }).fill("la-de-siempre-77");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL(/\/cambiar-contrasena/);
  await page.getByRole("button", { name: "Salir" }).click();
  // Que llegue a `/entrar` antes de entrar como otra: si no, esa navegación
  // corta la de la entrada, y en WebKit es un error
  await page.waitForURL(/\/entrar/);

  // Y la dirección se la restablece
  await entrarComo(page, USUARIOS.admin, "/admin/personas");
  // El verbo cambia: ya no se «pone», se «restablece»
  const fila = await accionPersona(page, correo, "Restablecer contraseña");
  await fila.getByRole("button", { name: "Generar" }).click();

  const campo = fila.locator('input[name="password"]');
  const nueva = await campo.inputValue();
  expect(nueva).toMatch(/^[a-z]+-[a-z]+-[a-z]+-\d+$/);

  await fila.getByRole("button", { name: "Guardar contraseña" }).click();

  /*
   * Lo que no puede pasar: que el panel se cierre y se lleve las dos cosas
   * que hacen falta para que esto sirva de algo.
   */
  await expect(page.getByText(/Contraseña puesta para/)).toBeVisible();
  await expect(campo).toHaveValue(nueva);
  // Ni Escape ni pulsar fuera se la llevan: se cierra a mano
  await page.keyboard.press("Escape");
  await expect(campo).toHaveValue(nueva);
  await fila.getByRole("button", { name: "Hecho" }).click();

  // Y la contraseña nueva entra
  /*
   * Salir ya lleva a `/entrar`: se espera a que llegue en vez de pedirlo
   * otra vez. Pedirlo aborta la navegación que acaba de empezar, y en
   * WebKit eso es un error, no un silencio como en Chromium.
   */
  await page.getByRole("button", { name: "Salir" }).click();
  await page.waitForURL(/\/entrar/);
  await page.getByLabel("Correo").fill(correo);
  await page.getByLabel("Contraseña", { exact: true }).fill(nueva);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();

  // Y como la puso la dirección, vuelve a ser temporal
  await expect(page).toHaveURL(/\/cambiar-contrasena/);

  await borrarCuenta(correo);
});

test("la dirección no se restablece su propia contraseña desde el panel", async ({
  page,
}) => {
  /*
   * Por qué no se deja, que no es por purismo.
   *
   * El panel va con la clave de servicio, y cambiar así una contraseña
   * invalida las sesiones de esa persona. Si esa persona eres tú, el
   * servidor te echa en el mismo instante en que se guarda: la contraseña
   * nueva queda puesta y no llega a enseñarse. Te quedas fuera de tu propia
   * cuenta con una clave que no sabe nadie —y si eres la única dirección,
   * no hay quien te la vuelva a poner.
   *
   * En Mi cuenta va por el cliente de sesión, que la renueva sin tirarte.
   */
  await entrarComo(page, USUARIOS.admin, "/admin/personas");

  const mia = page.locator("li").filter({ hasText: USUARIOS.admin }).first();

  await mia.getByRole("button", { name: /^Acciones de/ }).click();
  await expect(mia.getByRole("menuitem", { name: /(Poner|Restablecer) contraseña/ })).toHaveCount(0);

  // Y en su lugar se dice dónde sí
  const salida = mia.getByRole("menuitem", { name: /Mi cuenta/ });
  await expect(salida).toBeVisible();
  await salida.click();
  await expect(page).toHaveURL(/\/perfil/);
});

test("la contraseña que pone la dirección se cambia al entrar", async ({ page }) => {
  /*
   * Mientras nadie la cambie, la dirección la conoce. Por eso, en la
   * primera entrada, solo se puede cambiarla o salir: ni la raíz, ni Mi
   * cuenta, ni ninguna otra dirección escrita a mano.
   */
  const correo = `cambio.${Date.now()}@iwl.test`;

  await entrarComo(page, USUARIOS.admin, "/admin/personas");
  await page.getByText("Dar de alta a una persona").click();
  const alta = page.locator("form", { has: page.locator('input[name="email"]') });
  await alta.locator('input[name="email"]').fill(correo);
  await alta.locator('input[name="full_name"]').fill("Cambia su clave");
  await alta.locator('select[name="role"]').selectOption("revisor_niage");
  await alta.locator('input[name="password"]').fill("la-primera-clave-9");
  await alta.getByRole("button", { name: "Dar de alta" }).click();
  await expect(page.getByText(/la-primera-clave-9/)).toBeVisible();
  await page.getByRole("button", { name: "Cerrar" }).click();

  /*
   * Salir ya lleva a `/entrar`: se espera a que llegue en vez de pedirlo
   * otra vez. Pedirlo aborta la navegación que acaba de empezar, y en
   * WebKit eso es un error, no un silencio como en Chromium.
   */
  await page.getByRole("button", { name: "Salir" }).click();
  await page.waitForURL(/\/entrar/);
  await page.getByLabel("Correo").fill(correo);
  await page.getByLabel("Contraseña", { exact: true }).fill("la-primera-clave-9");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL(/\/cambiar-contrasena/, { timeout: 15_000 });

  // No hay otra salida que cambiarla
  await page.goto("/perfil");
  await expect(page).toHaveURL(/\/cambiar-contrasena/);

  // Repetir la que te dieron no vale: esa la conoce quien la puso
  await page.getByLabel("Nueva contraseña", { exact: true }).fill("la-primera-clave-9");
  await page.getByLabel("Otra vez", { exact: true }).fill("la-primera-clave-9");
  await page.getByRole("button", { name: "Guardar y entrar" }).click();
  await expect(page.getByText("Tiene que ser distinta de la que tenías.")).toBeVisible();

  await page.getByLabel("Nueva contraseña", { exact: true }).fill("la-segunda-clave-7");
  await page.getByLabel("Otra vez", { exact: true }).fill("la-segunda-clave-7");
  await page.getByRole("button", { name: "Guardar y entrar" }).click();

  // El acuse es estar dentro
  await expect(page).not.toHaveURL(/\/cambiar-contrasena|\/entrar/, { timeout: 15_000 });

  // Y ya se puede ir a cualquier sitio, también a cambiarla otra vez
  await page.goto("/perfil");
  await expect(page).toHaveURL(/\/perfil/);
  await page.getByLabel("Nueva contraseña", { exact: true }).fill("la-tercera-clave-5");
  await page.getByLabel("Otra vez", { exact: true }).fill("la-tercera-clave-5");
  await page.getByRole("button", { name: "Cambiar contraseña" }).click();
  await expect(page.getByText(/Contraseña cambiada/)).toBeVisible();

  // La nueva vale, la vieja ya no, y entrar ya no pide cambiarla
  /*
   * Salir ya lleva a `/entrar`: se espera a que llegue en vez de pedirlo
   * otra vez. Pedirlo aborta la navegación que acaba de empezar, y en
   * WebKit eso es un error, no un silencio como en Chromium.
   */
  await page.getByRole("button", { name: "Salir" }).click();
  await page.waitForURL(/\/entrar/);
  await page.getByLabel("Correo").fill(correo);
  await page.getByLabel("Contraseña", { exact: true }).fill("la-primera-clave-9");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText("El correo o la contraseña no son correctos.")).toBeVisible();

  await page.getByLabel("Contraseña", { exact: true }).fill("la-tercera-clave-5");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/entrar|\/cambiar-contrasena/, { timeout: 15_000 });

  await borrarCuenta(correo);
});

test("las dos contraseñas del cambio tienen que coincidir", async ({ page }) => {
  await entrarComo(page, USUARIOS.equipoIwl, "/perfil");

  await page.getByLabel("Nueva contraseña", { exact: true }).fill("una-clave-larga-1");
  await page.getByLabel("Otra vez", { exact: true }).fill("otra-clave-larga-2");
  await page.getByRole("button", { name: "Cambiar contraseña" }).click();

  await expect(page.getByText("Las dos contraseñas no coinciden.")).toBeVisible();
});

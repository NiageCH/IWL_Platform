import { expect, test } from "@playwright/test";
import {
  USUARIOS,
  actualizar,
  borrar,
  consultar,
  correosRecibidos,
  entrarComo,
  elegirSituacion,
  insertar,
} from "./entrada";

/**
 * El embudo de selección, de punta a punta.
 *
 * El recorrido que hace una candidatura es el producto: presentarse, pasar
 * por los pasos, y acabar firmando o descartada. Cada tramo toca una pieza
 * distinta —el formulario público, la vista del embudo, el disparador que
 * escribe el histórico, la función que crea la compañía— y que funcione uno
 * no dice nada de los demás.
 */

const COHORTE = "00000000-0000-0000-0003-000000000001";
const DUNA = "00000000-0000-0000-0005-000000000003";
const SELLO = Date.now();
const CORREO = `e2e.candidatura.${SELLO}@ejemplo.test`;
const STARTUP = `Prueba Embudo ${SELLO}`;
const SLUG = `prueba-embudo-${SELLO}`;

test("el equipo de IWL ve el embudo con su reparto por paso", async ({
  page,
}) => {
  await entrarComo(page, USUARIOS.equipoIwl, "/embudo");

  await expect(page.getByRole("heading", { name: "Embudo" })).toBeVisible();

  // El recorrido, con los pasos de la semilla
  await expect(page.getByText("Brota Analítica")).toBeVisible();
  await expect(page.getByText("Risco Energía").first()).toBeVisible();

  /*
   * Y la descartada, con el motivo a la vista. Que se vea por qué se cayó
   * cada una es la mitad de para qué sirve guardarlas.
   */
  await expect(page.getByText("Vela Fintech")).toBeVisible();
  await expect(page.getByText(/mercado bien atendido/i).first()).toBeVisible();
});

test("una fundadora no llega al embudo", async ({ page }) => {
  await entrarComo(page, USUARIOS.fundadoraMarea, "/embudo");

  // La echa a su proyecto: el embudo es de IWL
  await expect(page).not.toHaveURL(/\/embudo/);
});

test("una candidatura recorre el embudo y acaba siendo compañía", async ({
  page,
}) => {
  /*
   * Sin alta a mano (REVISION, 24 dic): toda candidatura llega por
   * /presentarse, que tiene su prueba. Aquí se crea por fuera.
   */
  await insertar("candidaturas", {
    cohort_id: COHORTE,
    nombre: STARTUP,
    contacto_nombre: "Fundadora Prueba",
    contacto_apellidos: "De Prueba",
    contacto_email: CORREO,
    estado: "presentada",
  });
  await entrarComo(page, USUARIOS.admin, "/embudo");

  // Se entra en su ficha
  await page.getByRole("link", { name: STARTUP, exact: true }).first().click();
  await expect(page.getByRole("heading", { name: STARTUP })).toBeVisible();

  /*
   * Nadie la mueve a mano (REVISION, 25 dic): con abrirla ya está en
   * revisión, y «Qué ha pasado» dice por qué. El recorrido entero, hasta la
   * cuenta creada, está en `comite.spec.ts`.
   */
  await expect(page.getByText(/^Pasó a En revisión: .* abrió la ficha$/)).toBeVisible();
  await expect(page.getByRole("button", { name: /^Pasar a|^Mover/ })).toHaveCount(0);

  // Corregir el paso: con motivo, y solo entre los de antes de la preselección
  await page.getByText("Corregir el paso", { exact: true }).click();
  const corregir = page.locator("form", { has: page.locator('select[name="estado"]') });
  await expect(corregir.locator("option")).toHaveText(["Elige…", "Presentada", "Reunión", "Comité de preselección"]);
  await corregir.locator("select").selectOption("reunion");
  await corregir.locator("textarea").fill("La reunión fue por teléfono, antes de presentarse.");
  await corregir.getByRole("button", { name: "Corregir" }).click();
  await expect(page.getByText(/^Pasó a Reunión: .* corrigió el paso\. La reunión fue por teléfono/)).toBeVisible();
  await expect(page.getByText("Firmar el acuerdo y crear la compañía")).toHaveCount(0);

  /*
   * Firmar desde aquí queda para el proceso anterior: una con el NDA
   * enviado y sin compañía. Se la pone ahí por fuera.
   */
  await actualizar("candidaturas", { contacto_email: `eq.${CORREO}` }, { estado: "nda" });
  await page.reload();

  // El histórico lo ha ido escribiendo la base, no la pantalla
  await expect(page.getByText("Cambio de paso").first()).toBeVisible();

  // Y se firma, que es lo que crea la compañía
  /*
   * Sin escribir el identificador: sale del nombre. Y la web como la
   * escribiría cualquiera, sin https. Las dos cosas iban en un solo campo
   * rotulado «Dirección web», y escribir la web impedía firmar.
   */
  await page.getByText("Firmar el acuerdo y crear la compañía").click();
  const firma = page.locator("form", { has: page.locator('input[name="slug"]') });
  await firma.getByLabel("Web de la compañía").fill(`www.${SLUG}.es`);
  /*
   * Sin sociedad, como Siren: firman las fundadoras a título personal, y
   * el campo ya trae a la persona de contacto.
   */
  await elegirSituacion(firma, "sin_constituir");
  await expect(firma.getByLabel(/Firman a título personal/)).not.toHaveValue("");
  await firma.getByRole("button", { name: /Firmar y crear/ }).click();

  /*
   * Lo que se comprueba es el resultado, no un mensaje de éxito.
   *
   * Firmar hace que la candidatura pase a `firmada`, y el panel de firmar
   * solo se enseña a las que no lo están: la acción se lleva por delante su
   * propio acuse. El acuse de verdad es la pantalla, que ahora dice que
   * firmó y enlaza con su ficha.
   */
  // Firmar crea la compañía con todo lo suyo; en Safari pasa a veces de 5 s
  await expect(
    page.getByRole("heading", { name: "Firmada", exact: true }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(
    page.getByRole("link", { name: /Ver su ficha en la cartera/ }),
  ).toBeVisible();

  // Y existe de verdad, con el identificador sacado del nombre
  await page.goto(`/cartera/${SLUG}`);
  await expect(page.getByRole("heading", { name: STARTUP })).toBeVisible();

  // Con su situación a la vista, como dato
  await expect(page.getByText("Sin sociedad constituida").first()).toBeVisible();

  // Con la web completa, aunque se escribiera sin https
  const [creada] = await consultar<{ website: string | null }>(
    "companies",
    { slug: `eq.${SLUG}` },
    "website",
  );
  expect(creada.website).toBe(`https://www.${SLUG}.es`);

  /*
   * Y lo firmado queda congelado.
   *
   * Se podía seguir cambiando el equity de una candidatura ya firmada, y el
   * equity firmado es el documento sobre el que se sostiene todo lo demás.
   * Lo impide un disparador, así que se comprueba intentándolo de verdad y
   * no mirando si la pantalla esconde el botón.
   */
  await page.goBack();
  const equity = page.locator('input[name="equity_pct"]');

  if ((await equity.count()) > 0) {
    await equity.first().fill("99");
    await page
      .locator("form", { has: equity })
      .getByRole("button", { name: /Guardar/ })
      .first()
      .click();
    await expect(page.getByText(/ya está firmada/)).toBeVisible();
  }

  // Y de todas formas el equity sigue siendo el que se firmó
  const [despues] = await consultar<{ equity_pct: number | null }>(
    "candidaturas",
    { nombre: `eq.${STARTUP}` },
    "equity_pct",
  );
  expect(Number(despues.equity_pct ?? 0)).not.toBe(99);
});

test("descartar pide el motivo y guarda desde dónde se cayó", async ({
  page,
}) => {
  await entrarComo(page, USUARIOS.admin, "/embudo");

  // Duna está en reunión en la semilla
  await page.getByRole("link", { name: "Duna Logística" }).first().click();

  await page.getByText("Descartar esta candidatura").click();
  const descarte = page.locator("form", {
    has: page.getByRole("button", { name: "Descartar y enviar el mensaje" }),
  });

  /*
   * Sin motivo no deja. Lo para el navegador, porque el campo es
   * obligatorio, así que no llega a haber mensaje del servidor: lo que se
   * comprueba es que no pasa nada, que es justo lo que tiene que pasar.
   *
   * El servidor también lo exige —el esquema pide tres caracteres—, y eso
   * no se puede comprobar desde aquí sin saltarse el formulario.
   */
  await descarte.getByRole("button", { name: "Descartar y enviar el mensaje" }).click();

  const bloqueado = await descarte
    .locator('textarea[name="motivo"]')
    .evaluate((e: HTMLTextAreaElement) => e.validity.valueMissing);
  expect(bloqueado).toBe(true);
  await expect(page.getByText("Descartada, con su motivo.")).toHaveCount(0);

  await descarte
    .locator('textarea[name="motivo"]')
    .fill("Sin validación con clientes todavía. Se le invita a volver.");

  /*
   * El mensaje sale solo al confirmar, así que se ve antes tal como llega.
   * Con el hueco del motivo sin rellenar no se puede mandar.
   */
  const mensaje = descarte.locator('textarea[name="mensaje"]');
  if (/\[/.test(await mensaje.inputValue())) {
    await descarte.getByRole("button", { name: "Descartar y enviar el mensaje" }).click();
    await expect(descarte.getByText(/Queda un hueco entre corchetes/).first()).toBeVisible();
  }
  const texto = `Gracias por presentaros. Prueba ${SELLO}: todavía es pronto.`;
  await mensaje.fill(texto);
  await expect(descarte.getByRole("region", { name: "Vista previa del correo" })).toContainText(texto);
  await descarte.getByRole("button", { name: "Descartar y enviar el mensaje" }).click();

  /*
   * Otra vez el resultado y no el mensaje: descartar hace que el panel de
   * descartar deje de enseñarse, y se lleva su acuse con él. Lo que confirma
   * que ha funcionado es la pantalla, que ahora dice desde dónde se cayó.
   */
  await expect(
    page.getByRole("heading", { name: "Descartada", exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/Se cayó en reunión/i)).toBeVisible();
  // Sale dos veces: en el bloque de descarte y en el histórico que escribe
  // el disparador, que es justo lo que se quiere
  await expect(page.getByText(/Sin validación con clientes/).first()).toBeVisible();

  // Y a ella le ha llegado, sin que nadie pulse nada más
  const [duna] = await consultar<{ contacto_email: string }>("candidaturas", { id: `eq.${DUNA}` }, "contacto_email");
  expect((await correosRecibidos(duna.contacto_email)).some((m) => m.texto.includes(texto))).toBe(true);
  await expect(page.getByRole("button", { name: "Enviarle el mensaje" })).toHaveCount(0);

  // Y reabrirla la devuelve donde estaba, no al principio
  await page.getByRole("button", { name: /Reabrir/ }).click();

  /*
   * Y lo mismo: reabrir quita el bloque de descarte, que es donde vive el
   * botón y su mensaje. Lo que confirma que ha ido bien es que vuelve a
   * Reunión —no a Presentada—, que es la gracia de reabrir donde se quedó.
   */
  await expect(page.getByText("Pasó a Reunión: se reabrió donde se quedó").first()).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Descartada", exact: true }),
  ).toHaveCount(0);
});

test.afterAll(async () => {
  /*
   * Se deja todo como estaba, y por fuera del camino que se prueba.
   *
   * La candidatura primero y la compañía después, no al revés.
   *
   * Borrar la compañía deja `company_id` en nulo —así está la clave ajena—,
   * y entonces la candidatura sigue siendo `firmada` sin compañía, que es
   * justo lo que prohíbe el constraint `firmada_tiene_compania`. El borrado
   * fallaba por una regla que está bien puesta.
   *
   * Y Duna vuelve a reunión con sus campos de descarte limpios: la primera
   * versión solo borraba los eventos, así que la segunda pasada la
   * encontraba descartada y no había panel de descartar que pulsar.
   */
  await borrar("candidaturas", { contacto_email: CORREO });
  await borrar("companies", { slug: SLUG });

  await actualizar(
    "candidaturas",
    { id: `eq.${DUNA}` },
    {
      estado: "reunion",
      descartada_desde: null,
      descartada_motivo: null,
      descartada_at: null,
      descartada_por: null,
    },
  );

  await borrar("candidatura_eventos", {
    candidatura_id: DUNA,
    tipo: "cambio_estado",
  });
});

test("la convocatoria se abre y se cierra desde el embudo", async ({ page }) => {
  await entrarComo(page, USUARIOS.admin, "/embudo");

  await page.getByText("Abrir o cerrar la convocatoria", { exact: true }).click();
  const form = page.locator("form", {
    has: page.locator('select[name="abierta"]'),
  });

  await form.locator('select[name="cohort_id"]').selectOption(COHORTE);
  await form.locator('select[name="abierta"]').selectOption("true");
  await form.getByRole("button", { name: "Guardar" }).click();

  await expect(page.getByText("Convocatoria abierta.", { exact: true })).toBeVisible();

  /*
   * Y se comprueba en la base, no solo el mensaje. Son dos cosas distintas:
   * el mensaje dice que la acción terminó bien, la fila dice que la
   * convocatoria quedó abierta.
   *
   * Con `poll` y no con una lectura directa. El mensaje aparece en cuanto
   * la acción devuelve, pero la fila tarda un instante más en verse desde
   * otra conexión, y leer de inmediato era una carrera: el fichero pasaba
   * cuando se ejecutaba solo —porque la fila ya estaba abierta de la pasada
   * anterior— y fallaba en cuanto algo la dejaba cerrada antes.
   */
  await expect
    .poll(
      async () => {
        const [c] = await consultar<{ convocatoria_abierta: boolean }>(
          "cohorts",
          { id: `eq.${COHORTE}` },
          "convocatoria_abierta",
        );
        return c.convocatoria_abierta;
      },
      { timeout: 10_000 },
    )
    .toBe(true);

  /*
   * Y la dirección donde se presenta la gente está a la vista.
   *
   * Rodrigo abrió la convocatoria y no encontró por dónde entrar al
   * formulario: la ruta solo existía en el código. Es el enlace que se
   * reparte por correo o en LinkedIn, así que tiene que verse y poder
   * copiarse desde donde se abre la convocatoria.
   */
  await expect(page.getByText("Reparte esta dirección")).toBeVisible();
  await expect(
    page.getByText(/\/presentarse$/).first(),
  ).toBeVisible();

  // Con la convocatoria abierta, el formulario público admite candidaturas
  await page.goto("/presentarse");
  await expect(
    page.getByRole("heading", { name: "Presenta tu startup" }),
  ).toBeVisible();
  await expect(page.locator('input[name="nombre"]')).toBeVisible();
});

/**
 * El caso de Luciana (REVISION, 21 dic): la cohorte conservaba la fecha de
 * cierre de la convocatoria anterior. Puso «Sí», guardó sin tocar la fecha,
 * el Embudo le dijo que estaba abierta y /presentarse, que también mira la
 * fecha, decía que no había ninguna.
 */
test("abrir la convocatoria con una fecha de cierre pasada falla, y con una futura /presentarse admite", async ({ page }) => {
  const [antes] = await consultar<{
    convocatoria_abierta: boolean;
    convocatoria_cierra: string | null;
    convocatoria_texto: string | null;
  }>("cohorts", { id: `eq.${COHORTE}` }, "convocatoria_abierta,convocatoria_cierra,convocatoria_texto");

  const dia = (n: number) => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const texto = `Para startups lideradas por mujeres · ${SELLO}`;

  await actualizar(
    "cohorts",
    { id: `eq.${COHORTE}` },
    { convocatoria_abierta: false, convocatoria_cierra: dia(-30), convocatoria_texto: texto },
  );

  try {
    await entrarComo(page, USUARIOS.admin, "/embudo");
    await page.getByText("Abrir o cerrar la convocatoria", { exact: true }).click();
    const form = page.locator("form", { has: page.locator('select[name="abierta"]') });
    await form.locator('select[name="cohort_id"]').selectOption(COHORTE);

    // El texto que lee quien se presenta viene cargado: antes cada guardado lo dejaba en blanco
    await expect(form.locator('textarea[name="texto"]')).toHaveValue(texto);

    // Sí, sin tocar la fecha que traía: no se guarda, y lo dice en el campo
    await form.locator('select[name="abierta"]').selectOption("true");
    await form.getByRole("button", { name: "Guardar" }).click();
    await expect(form.getByText(/ya ha pasado: pon una de hoy en adelante/).first()).toBeVisible();
    const [tras] = await consultar<{ convocatoria_abierta: boolean }>("cohorts", { id: `eq.${COHORTE}` }, "convocatoria_abierta");
    expect(tras.convocatoria_abierta).toBe(false);

    // Con la fecha en el futuro, sí; y la comprobación lee lo que va a ver la página pública
    await form.locator('input[name="cierra"]').fill(dia(30));
    await form.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByText("Convocatoria abierta.", { exact: true })).toBeVisible();
    const comprobacion = page.locator("[data-comprobacion-convocatoria]");
    await expect(comprobacion.getByText("Sí", { exact: true })).toBeVisible();
    await expect(comprobacion.getByRole("button", { name: "Copiar enlace" })).toBeVisible();
    const [abierta] = await consultar<{ convocatoria_texto: string | null }>("cohorts", { id: `eq.${COHORTE}` }, "convocatoria_texto");
    expect(abierta.convocatoria_texto).toBe(texto);

    await page.goto("/presentarse");
    await expect(page.locator('input[name="nombre"]')).toBeVisible();

    /*
     * Y si se queda marcada mientras pasa la fecha, el Embudo lo dice en vez
     * de llamarla abierta. Por la API ya no se puede dejar así: se prepara
     * por debajo del disparador, como si hubieran pasado los días.
     */
    const { default: postgres } = await import("postgres");
    const sql = postgres(process.env.SUPABASE_DB_URL || "postgresql://postgres:postgres@127.0.0.1:54322/postgres", {
      max: 1,
      onnotice: () => {},
    });
    try {
      await sql.begin(async (tx) => {
        await tx`set local session_replication_role = replica`;
        await tx`update cohorts set convocatoria_cierra = ${dia(-2)}::date where id = ${COHORTE}`;
      });
    } finally {
      await sql.end();
    }
    await page.goto("/embudo");
    await expect(page.getByText(/marcada como abierta, pero cerró el/)).toBeVisible();
    await expect(page.getByText(/está abierta/)).toHaveCount(0);
    await page.getByText("Abrir o cerrar la convocatoria", { exact: true }).click();
    await expect(page.locator("[data-comprobacion-convocatoria]").getByText("No", { exact: true })).toBeVisible();
  } finally {
    // Cerrada primero: el guardián no deja escribir una abierta con fecha pasada
    await actualizar("cohorts", { id: `eq.${COHORTE}` }, { convocatoria_abierta: false });
    await actualizar("cohorts", { id: `eq.${COHORTE}` }, antes);
  }
});

test("una candidatura de demostración se ve pero no cuenta", async ({ page }) => {
  /*
   * Como Marea en la cartera: la de muestra está para enseñarse, así que
   * sigue en la lista con su distintivo, pero sale de los números. Una
   * muestra firmada en un embudo de tres reales cambia la conversión entera.
   */
  const BROTA = "00000000-0000-0000-0005-000000000001";
  await entrarComo(page, USUARIOS.equipoIwl, "/embudo");

  // La cifra de la tarjeta de su nota, no la primera ni la última de la rejilla
  const enProceso = page
    .getByText("Candidaturas vivas ahora mismo", { exact: true })
    .locator("xpath=..")
    .locator(".cifra-dato");
  const antes = Number((await enProceso.innerText()).replace(/\D/g, ""));

  try {
    await actualizar("candidaturas", { id: `eq.${BROTA}` }, { is_demo: true });
    await page.reload();

    await expect(enProceso).toHaveText(String(antes - 1));

    const fila = page.locator("li").filter({ hasText: "Brota Analítica" }).first();
    await expect(fila).toBeVisible();
    await expect(fila.getByText("Demo", { exact: true })).toBeVisible();
  } finally {
    await actualizar("candidaturas", { id: `eq.${BROTA}` }, { is_demo: false });
  }
});

test("un identificador ocupado se dice en su campo, no en un aviso general", async ({
  page,
}) => {
  /*
   * El fallo que paró la firma de Siren: un mensaje arriba que no decía de
   * qué campo era. Aquí se escribe a mano uno que ya existe y se comprueba
   * que el error sale debajo del campo, con las opciones abiertas, y que no
   * se ha firmado nada. Firmar desde aquí queda para el proceso anterior,
   * así que Duna se pone con el NDA enviado y se devuelve al acabar.
   */
  const [antes] = await consultar<{ estado: string }>("candidaturas", { id: `eq.${DUNA}` }, "estado");
  const desde = new Date().toISOString();
  await actualizar("candidaturas", { id: `eq.${DUNA}` }, { estado: "nda" });
  try {
    await entrarComo(page, USUARIOS.admin, `/embudo/${DUNA}`);
    await page.getByText("Firmar el acuerdo y crear la compañía").click();
    const firma = page.locator("form", { has: page.locator('input[name="slug"]') });

    await elegirSituacion(firma, "sin_constituir");
    await firma.getByText("Opciones avanzadas").click();
    await firma
      .getByLabel("Identificador en la plataforma, no es la web")
      .fill("marea-clinica");
    await firma.getByRole("button", { name: /Firmar y crear/ }).click();

    await expect(
      firma.getByText(/Ya hay una compañía con «marea-clinica»\. Prueba con marea-clinica-2\./),
    ).toBeVisible();
    await expect(firma.getByText("Revisa este campo: el identificador en la plataforma.")).toBeVisible();

    const [duna] = await consultar<{ estado: string }>("candidaturas", { id: `eq.${DUNA}` }, "estado");
    expect(duna.estado).not.toBe("firmada");
  } finally {
    await actualizar("candidaturas", { id: `eq.${DUNA}` }, { estado: antes.estado });
    // Los dos cambios de paso que ha escrito el disparador no son de la semilla
    const nuevos = await consultar<{ id: string }>(
      "candidatura_eventos",
      { candidatura_id: `eq.${DUNA}`, created_at: `gte.${desde}` },
      "id",
    );
    for (const e of nuevos) await borrar("candidatura_eventos", { id: e.id });
  }
});

test("la ficha de una candidatura no se sale de la pantalla con un enlace largo", async ({
  page,
}) => {
  /*
   * Lo que vio Rodrigo con Prueba_Ro: la ficha se salía por la derecha y
   * «Con quién se habla» parecía vacío. Era lo mismo: un enlace largo
   * estiraba la columna de la izquierda y empujaba la de la derecha fuera
   * de la pantalla. Los datos estaban.
   */
  const c = await insertar<{ id: string }>("candidaturas", {
    cohort_id: COHORTE,
    nombre: `Ficha Ancha ${SELLO}`,
    contacto_nombre: "Persona de contacto con nombre largo",
    contacto_email: `e2e.ancha.${SELLO}@ejemplo.test`,
    notas: "https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789abcdefghijklmnop?usp=sharing",
  });
  await insertar("candidatura_enlaces", {
    candidatura_id: c.id,
    titulo: "Pitch",
    url: "https://docs.google.com/presentation/d/1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789abcdefghijklmnopqrstu/edit",
  });

  try {
    await entrarComo(page, USUARIOS.admin, `/embudo/${c.id}`);
    for (const ancho of [390, 1180, 1440]) {
      await page.setViewportSize({ width: ancho, height: 900 });
      /*
       * Se espera a que se asiente: justo después de cambiar el ancho, con
       * la máquina cargada, la medida puede pillar la página a medio
       * recolocar y dar unos píxeles de más que no son de nada. Un desborde
       * de verdad no se va, y el mensaje nombra qué se sale.
       */
      const medir = () =>
        page.evaluate(() => {
          const ancho = document.documentElement.clientWidth;
          const culpables = Array.from(document.querySelectorAll("body *"))
            .filter((el) => el.getBoundingClientRect().right > ancho + 1)
            .slice(-3)
            .map((el) => `${el.tagName.toLowerCase()}.${String((el as HTMLElement).className).slice(0, 50)}`);
          return `${document.documentElement.scrollWidth - ancho} px ${culpables.join(" | ")}`.trim();
        });
      await expect.poll(medir, { message: `A ${ancho} px la ficha se sale` }).toBe("0 px");

      // Y el contacto se ve, dentro de la pantalla
      const correo = page.getByRole("link", { name: `e2e.ancha.${SELLO}@ejemplo.test` });
      await correo.scrollIntoViewIfNeeded();
      const caja = await correo.boundingBox();
      expect(caja!.x + caja!.width).toBeLessThanOrEqual(ancho);
    }
  } finally {
    await borrar("candidaturas", { id: c.id });
  }
});

test("corregir los datos no borra lo que el formulario no enseña", async ({ page }) => {
  /*
   * El formulario de corrección no lleva cómo llegó, en qué punto dice
   * estar, cuántas son ni las notas. Guardarlo los dejaba en blanco, cada
   * vez y sin decir nada.
   */
  const c = await insertar<{ id: string }>("candidaturas", {
    cohort_id: COHORTE,
    nombre: `Sin Perder ${SELLO}`,
    contacto_nombre: "Quien Sea",
    contacto_email: `e2e.sinperder.${SELLO}@ejemplo.test`,
    origen: "Recomendación de una mentora",
    estado_declarado: "mvp_sin_piloto",
    equipo_personas: 3,
    notas: "Notas que no se pueden perder",
  });

  try {
    await entrarComo(page, USUARIOS.admin, `/embudo/${c.id}`);
    await page.getByRole("button", { name: "Corregir los datos" }).click();
    await page.getByLabel("Sector").fill("Salud");
    // El de este formulario: «El acuerdo» tiene otro «Guardar»
    const correccion = page.locator("form", { has: page.getByLabel("Sector") });
    await correccion.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByText("Ficha actualizada.")).toBeVisible();

    const [despues] = await consultar<Record<string, unknown>>(
      "candidaturas",
      { id: `eq.${c.id}` },
      "sector, origen, estado_declarado, equipo_personas, notas",
    );
    expect(despues).toEqual({
      sector: "Salud",
      origen: "Recomendación de una mentora",
      estado_declarado: "mvp_sin_piloto",
      equipo_personas: 3,
      notas: "Notas que no se pueden perder",
    });
  } finally {
    await borrar("candidaturas", { id: c.id });
  }
});

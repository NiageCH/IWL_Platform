import { expect, test } from "@playwright/test";
import {
  USUARIOS,
  actualizar,
  borrar,
  borrarCuenta,
  consultar,
  crearCuenta,
  entrarComo,
  insertar,
  llamar,
} from "./entrada";

/**
 * «Preseleccionadas», en el Embudo (REVISION, 23 dic), con dos recién
 * nacidas: una facturando (due diligence), con su fundadora con cuenta, y
 * una en idea (diagnóstico).
 *
 * Cada una sale con su estadio y su paso; la que factura, con el avance del
 * due diligence, «Validar» y «Recordar»; la de idea, con su diagnóstico.
 * Ninguna sale en la cartera de IWL: su mentora las ve en su bloque
 * aparte, y quien no es de IWL ni su mentora no ve nada.
 */

const COHORTE = "00000000-0000-0000-0003-000000000001";
const SELLO = Date.now();
const ACEL = `Entrada Acel ${SELLO}`;
const CONS = `Entrada Cons ${SELLO}`;
const CORREO = `e2e.entrada.${SELLO}@ejemplo.test`;
const MENTORA = "mentor@iwl.test";

async function nacer(nombre: string, estadio: string, correo: string) {
  const c = await insertar<{ id: string }>("candidaturas", {
    cohort_id: COHORTE,
    nombre,
    contacto_nombre: `Contacto ${nombre}`,
    contacto_email: correo,
    estado: "preseleccionada",
    estado_verificado: estadio,
    situacion_societaria: "sin_constituir",
  });
  const [admin] = await consultar<{ id: string }>("profiles", { email: `eq.${USUARIOS.admin}` }, "id");
  await llamar("registrar_nda_externo", {
    p_candidatura: c.id,
    p_profile: admin.id,
    p_firmado_on: "2026-11-01",
    p_documento: null,
    p_url: "https://ejemplo.test/nda.pdf",
  });
  const [con] = await consultar<{ company_id: string }>("candidaturas", { id: `eq.${c.id}` }, "company_id");
  const [co] = await consultar<{ slug: string }>("companies", { id: `eq.${con.company_id}` }, "slug");
  return { candidatura: c.id, compania: con.company_id, slug: co.slug };
}

test("las preseleccionadas, en el Embudo con su paso y lo que le toca, y fuera de la cartera", async ({ page }) => {
  const creadas: { candidatura: string; compania: string; slug: string }[] = [];
  try {
    const acel = await nacer(ACEL, "facturando", CORREO);
    creadas.push(acel);
    const cons = await nacer(CONS, "idea", `e2e.entrada.cons.${SELLO}@ejemplo.test`);
    creadas.push(cons);

    const ella = await crearCuenta(CORREO);
    await actualizar("profiles", { id: `eq.${ella}` }, { full_name: `Contacto ${ACEL}` });
    await insertar("company_members", { company_id: acel.compania, profile_id: ella, member_role: "fundadora" });
    const [mentora] = await consultar<{ id: string }>("profiles", { email: `eq.${MENTORA}` }, "id");
    await insertar("company_members", { company_id: cons.compania, profile_id: mentora.id, member_role: "mentor_principal" });

    await entrarComo(page, USUARIOS.admin, "/embudo");
    const bloque = page.locator("section", { has: page.getByRole("heading", { name: "Preseleccionadas", exact: true }) });
    await expect(bloque).toBeVisible();

    // Facturando, con due diligence: su paso, el avance, Validar y Recordar
    const filaAcel = bloque.locator("li").filter({ hasText: ACEL });
    await expect(filaAcel.getByText("Facturando", { exact: true })).toBeVisible();
    await expect(filaAcel.getByText(/Confirmar su situación societaria/)).toBeVisible();
    await expect(filaAcel.getByText(/Due diligence: 0 de \d+ obligatorios validados/)).toBeVisible();
    await expect(filaAcel.getByRole("link", { name: "Validar" })).toHaveAttribute("href", `/cartera/${acel.slug}/diligencia`);
    await expect(filaAcel.getByRole("button", { name: "Recordar" })).toBeVisible();

    // Idea: el diagnóstico, sin due diligence
    const filaCons = bloque.locator("li").filter({ hasText: CONS });
    await expect(filaCons.getByText("Idea", { exact: true })).toBeVisible();
    await expect(filaCons.getByText(/Diagnóstico: 0 de \d+ revisados/).first()).toBeVisible();
    await expect(filaCons.getByText(/Due diligence:/)).toHaveCount(0);

    // Y en su pestaña de due diligence se dice que no lo tiene: va con diagnóstico (REVISION, 22 nov)
    await page.goto(`/cartera/${cons.slug}/diligencia`);
    await expect(page.locator("[data-diagnostico]")).toContainText("su revisión de entrada es el diagnóstico");
    await page.goto(`/cartera/${acel.slug}/diligencia`);
    await expect(page.locator("[data-diagnostico]")).toHaveCount(0);

    // Sin Acuerdo no se trabaja: no hay dónde imputar horas, y se dice por qué donde se imputan
    await page.goto(`/cartera/${cons.slug}/sesiones`);
    await expect(page.getByText(/Todavía no hay Acuerdo firmado: las horas de acompañamiento cuentan desde la firma/)).toBeVisible();

    /*
     * Con la situación confirmada y lo obligatorio validado, le toca a IWL
     * convocar el comité de selección, y es un aviso de dirección. Se
     * valida por fuera: la compañía es de esta prueba.
     */
    await actualizar("companies", { id: `eq.${acel.compania}` }, { situacion_confirmada_at: new Date().toISOString() });
    await actualizar("dd_items", { company_id: `eq.${acel.compania}`, is_required: "eq.true" }, { status: "validado" });
    await page.goto("/embudo");
    await expect(
      bloque.locator("li").filter({ hasText: ACEL }).getByText(/Convocar el comité de selección · le toca a IWL/),
    ).toBeVisible();
    await page.goto("/cartera");
    const convocar = page.locator('li[data-aviso="seleccion"]').filter({ hasText: ACEL });
    await expect(convocar).toContainText(new RegExp(`${ACEL} está lista para el comité de selección: todo el due diligence obligatorio validado \\(\\d+ de \\d+\\)`));

    // El aviso lleva a la franja y al bloque del comité, a la vista
    await convocar.getByRole("link", { name: "Convocar el comité de selección" }).click();
    await expect(page).toHaveURL(/\?aviso=seleccion#seleccion$/);
    const franja = page.getByRole("region", { name: "Has venido a" });
    await expect(franja).toContainText(`convocar el comité de selección de ${ACEL}`);
    await expect(page.locator("#seleccion").getByRole("link", { name: "Convocar el comité de selección" })).toHaveAttribute(
      "href",
      `/embudo/${acel.candidatura}#comite`,
    );

    /*
     * El tope del diagnóstico (idea): con 15 días sin Acuerdo, atención en
     * la fila y aviso de dirección aunque el diagnóstico no esté: con lo que
     * falta, dirección lo convoca con su motivo. La fecha se mueve por fuera.
     */
    await actualizar("companies", { id: `eq.${cons.compania}` }, { situacion_confirmada_at: new Date().toISOString() });
    const hace15 = new Date(Date.now() - 15 * 86_400_000).toISOString();
    await actualizar("companies", { id: `eq.${cons.compania}` }, { created_at: hace15 });
    await page.goto("/embudo");
    await expect(bloque.locator("li").filter({ hasText: CONS }).getByText("15 días sin Acuerdo")).toBeVisible();
    await page.goto("/cartera");
    const tope = page.locator('li[data-aviso="seleccion"]').filter({ hasText: CONS });
    await expect(tope).toHaveCount(1);
    await expect(tope).toContainText(`${CONS} lleva 15 días preseleccionada sin Acuerdo`);

    /*
     * Con «entra» firmado, le toca a dirección proponerle el Acuerdo
     * (REVISION, 20 nov): otro aviso que se calcula, y que lleva al bloque
     * del Anexo, en Programa. El acta se pone por fuera; se va con la
     * candidatura al acabar.
     */
    const [admin] = await consultar<{ id: string }>("profiles", { email: `eq.${USUARIOS.admin}` }, "id");
    const acta = await insertar<{ id: string }>("comite_actas", {
      candidatura_id: acel.candidatura,
      tipo: "seleccion",
      decision: "entra",
      resumen: "Prueba de interfaz",
    });
    await insertar("comite_firmas", { acta_id: acta.id, profile_id: admin.id });
    await llamar("firmar_acta", { p_acta: acta.id, p_profile: admin.id, p_ip: "1.2.3.4", p_ua: "prueba" });
    await page.goto("/cartera");
    await expect(page.locator('li[data-aviso="seleccion"]').filter({ hasText: ACEL })).toHaveCount(0);
    const proponer = page.locator('li[data-aviso="proponer_acuerdo"]').filter({ hasText: ACEL });
    await expect(proponer).toContainText(`El comité de selección ha dicho que ${ACEL} entra; falta proponerle el Acuerdo`);
    await proponer.getByRole("link", { name: "Proponer el Acuerdo" }).click();
    await expect(page).toHaveURL(new RegExp(`/cartera/${acel.slug}/programa\\?aviso=proponer#anexo$`));
    await expect(page.getByRole("region", { name: "Has venido a" })).toContainText(`proponerle el Acuerdo a ${ACEL}`);

    // Fuera de la cartera: en ella solo llevan a ellas los avisos y las altas en curso
    await page.goto("/cartera");
    const restoDeLaCartera = page.locator("main section", {
      hasNot: page.getByRole("heading", { name: /^(Altas en curso|Avisos)$/ }),
    });
    for (const slug of [acel.slug, cons.slug]) {
      await expect(restoDeLaCartera.locator(`a[href="/cartera/${slug}"]`)).toHaveCount(0);
    }
    await expect(page.getByRole("heading", { name: "Preseleccionadas", exact: true })).toHaveCount(0);

    // Su mentora, que no ve el Embudo, la tiene en su bloque aparte, y solo la suya
    await page.getByRole("button", { name: "Salir" }).first().click();
    await page.waitForURL(/\/entrar/);
    await entrarComo(page, MENTORA, "/cartera");
    const suyas = page.locator("section", {
      has: page.getByRole("heading", { name: "Preseleccionadas que mentorizas", exact: true }),
    });
    await expect(suyas.locator(`a[href="/cartera/${cons.slug}"]`)).toHaveCount(1);
    await expect(suyas.locator(`a[href="/cartera/${acel.slug}"]`)).toHaveCount(0);
    await suyas.locator(`a[href="/cartera/${cons.slug}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/cartera/${cons.slug}$`));

    // Quien no es de IWL ni su mentora no ve nada de ellas
    await page.getByRole("button", { name: "Salir" }).first().click();
    await page.waitForURL(/\/entrar/);
    await entrarComo(page, USUARIOS.revisorMarea, "/cartera");
    await expect(page.getByRole("heading", { name: /^Preseleccionadas/ })).toHaveCount(0);
  } finally {
    for (const c of creadas) {
      await borrar("candidaturas", { id: c.candidatura });
      await borrar("companies", { id: c.compania });
    }
    await borrarCuenta(CORREO);
  }
});

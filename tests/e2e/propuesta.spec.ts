import { expect, test } from "@playwright/test";
import {
  USUARIOS,
  actualizar,
  borrar,
  borrarCuenta,
  consultar,
  correosRecibidos,
  crearCuenta,
  entrarComo,
  insertar,
  llamar,
  preseleccionar,
} from "./entrada";

/**
 * Negociar la propuesta de Acuerdo (REVISION, 23 dic): IWL la cambia, ella
 * no se queda sin nada mientras tanto, no puede aceptar la que ya no vale, y
 * en la nueva ve qué ha cambiado. Con ella y dirección a la vez, cada una en
 * su ventana, que es como pasa.
 */

const COHORTE = "00000000-0000-0000-0003-000000000001";

test("la propuesta cambia: ella ve la última, qué ha cambiado, y acepta solo la vigente", async ({ page, browser }, info) => {
  test.setTimeout(90_000);
  const sello = Date.now();
  const nombre = `Negocia ${sello}`;
  const correo = `e2e.propuesta.${sello}@ejemplo.test`;
  const persona = `Fundadora Negocia ${sello}`;
  let compania: string | null = null;
  const candidatura = await insertar<{ id: string }>("candidaturas", {
    cohort_id: COHORTE,
    nombre,
    contacto_nombre: persona,
    contacto_email: correo,
    estado: "preseleccionada",
    estado_verificado: "idea",
    situacion_societaria: "sin_constituir",
  });
  const suya = await browser.newContext({ ...info.project.use });
  const ella = await suya.newPage();
  try {
    const [admin] = await consultar<{ id: string }>("profiles", { email: `eq.${USUARIOS.admin}` }, "id");
    const nacida = await preseleccionar(candidatura.id);
    compania = nacida.compania;
    const acta = await insertar<{ id: string }>("comite_actas", {
      candidatura_id: candidatura.id,
      tipo: "seleccion",
      decision: "entra",
      resumen: "Encaja en la cohorte y el equipo está completo.",
      advertencia_motivo: "Prueba de interfaz: el diagnóstico se revisa aparte.",
    });
    await insertar("comite_firmas", { acta_id: acta.id, profile_id: admin.id });
    await llamar("firmar_acta", { p_acta: acta.id, p_profile: admin.id, p_ip: "1.2.3.4", p_ua: "prueba" });

    const cuenta = await crearCuenta(correo);
    await actualizar("profiles", { id: `eq.${cuenta}` }, { role: "fundadora", full_name: persona });
    await insertar("company_members", { company_id: compania, profile_id: cuenta, member_role: "fundadora" });
    await actualizar("milestones", { company_id: `eq.${compania}`, origin: "eq.societario" }, { due_date: "2027-03-01" });

    await insertar("roadmap_stages", {
      company_id: compania,
      name: "De idea a MVP",
      objective: "Validar",
      order_index: 1,
      tramo: 1,
      starts_on: "2027-01-01",
      ends_on: "2027-06-30",
    });

    // La primera propuesta, puesta por fuera: proponer tiene su prueba en acuerdo.spec.ts
    const anexo = await insertar<{ id: string }>("annexes", {
      company_id: compania,
      version: 1,
      duration_months: 12,
      committed_hours: 120,
      equity_pct: 3,
    });
    await actualizar(
      "annexes",
      { id: `eq.${anexo.id}` },
      { status: "propuesto", firmantes: [{ nombre: persona, calidad: "personal" }] },
    );

    // Ella la abre y la comenta. Es la primera: no hay nada con que comparar
    await entrarComo(ella, correo, "/proyecto/programa");
    await expect(ella.getByText("120 h", { exact: true })).toBeVisible();
    await expect(ella.getByRole("region", { name: "Qué ha cambiado" })).toHaveCount(0);
    await ella.getByLabel("Comentar la propuesta").fill("Necesitamos más horas de mentoría.");
    await ella.getByRole("button", { name: "Enviar el comentario" }).click();
    await expect(ella.getByText("Sin responder todavía")).toBeVisible();

    // Dirección la devuelve a borrador
    await entrarComo(page, USUARIOS.admin, `/cartera/${nacida.slug}/programa`);
    // Con la propuesta enviada la hoja de ruta no se cambia, y se dice cómo
    await page.goto(`/cartera/${nacida.slug}/ruta`);
    await expect(page.getByText(/va en la propuesta de Acuerdo que ya tiene ella/)).toBeVisible();
    await page.getByRole("link", { name: "devuelve la propuesta a borrador" }).click();
    await page.getByRole("button", { name: "Volver a borrador para cambiarlo" }).click();
    const cifras = page.locator("form", { has: page.locator('input[name="duration_months"]') });
    await expect(cifras).toBeVisible();

    // En otra pestaña, ella sigue teniendo la última, en solo lectura y con lo hablado
    const otra = await suya.newPage();
    await otra.goto("/proyecto");
    await expect(otra.getByText(/está preparando una propuesta nueva del Acuerdo/)).toBeVisible();
    await otra.goto("/proyecto/programa");
    await expect(otra.getByText(/está preparando una propuesta nueva\. Esta es la última/)).toBeVisible();
    await expect(otra.getByText("120 h", { exact: true })).toBeVisible();
    await expect(otra.getByText("Necesitamos más horas de mentoría.")).toBeVisible();
    await expect(otra.getByRole("button", { name: "Aceptar la propuesta" })).toHaveCount(0);
    const pdf = await suya.request.get(new URL(`/anexo/${anexo.id}`, otra.url()).toString());
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()["content-type"]).toBe("application/pdf");

    // Dirección cambia las horas y se la propone otra vez
    await cifras.locator('input[name="committed_hours"]').fill("140");
    await cifras.getByRole("button", { name: "Guardar el Anexo" }).click();
    await expect(page.getByText("Anexo guardado.")).toBeVisible();
    await page.getByText("Proponerle el Acuerdo", { exact: true }).first().click();
    const proponer = page.locator("form", { has: page.getByRole("button", { name: "Proponerle el Acuerdo" }) });
    await proponer.getByRole("button", { name: "Proponerle el Acuerdo" }).click();
    await expect(page.getByText(/Propuesta de Acuerdo del .*, la 2\.ª\. Falta que ella la acepte/)).toBeVisible();
    await expect(page.getByRole("region", { name: "Qué ha cambiado" })).toContainText("Ahora: 140 h");
    const [aviso] = await correosRecibidos(correo);
    expect(aviso.asunto).toBe(`Hemos cambiado tu propuesta de Acuerdo · ${nombre}`);

    // La ventana de antes sigue con la primera: no deja aceptarla
    await ella.getByRole("button", { name: "Aceptar la propuesta" }).click();
    await expect(ella.getByText(/La propuesta ha cambiado desde que abriste esta página/)).toBeVisible();
    const [sigue] = await consultar<{ status: string }>("annexes", { id: `eq.${anexo.id}` }, "status");
    expect(sigue.status).toBe("propuesto");

    // Al recargar, la nueva con lo que cambia, y el comentario dice de cuál era
    await ella.reload();
    const cambios = ella.getByRole("region", { name: "Qué ha cambiado" });
    await expect(cambios).toContainText("Qué ha cambiado respecto a la 1.ª propuesta");
    // Lo que no ha cambiado no sale. El valor de las horas sí puede: depende de la tarifa del programa
    await expect(cambios).not.toContainText("Duración");
    await expect(cambios).not.toContainText("Equity");
    await expect(cambios).toContainText("Horas comprometidas");
    await expect(cambios).toContainText("Antes: 120 h");
    await expect(cambios).toContainText("Ahora: 140 h");
    await expect(ella.getByText(/Comentario del .*, sobre la 1\.ª propuesta/)).toBeVisible();
    await ella.getByText("Historial de versiones · 2").click();
    await expect(ella.getByText(/Cambió: Horas comprometidas, de 120 h a 140 h/)).toBeVisible();

    await ella.getByRole("button", { name: "Aceptar la propuesta" }).click();
    await expect(ella.getByText(/aceptada el .*Falta firmarla/)).toBeVisible();
  } finally {
    await suya.close();
    await borrar("candidaturas", { id: candidatura.id });
    if (compania) await borrar("companies", { id: compania });
    await borrarCuenta(correo);
  }
});

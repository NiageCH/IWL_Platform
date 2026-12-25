import { expect, test } from "@playwright/test";
import { USUARIOS, borrar, borrarCuenta, consultar, correosRecibidos, entrarComo, insertar, quitarFicheros } from "./entrada";

/**
 * El acta de comité, de punta a punta, con una candidatura recién creada.
 *
 * Está en MVP, así que la vía propuesta es Construcción. Dirección redacta
 * el acta, la firma —es el único miembro—, y con esa firma se cierra: la
 * candidatura pasa a Preseleccionada con su vía, y el PDF va al expediente.
 */

const COHORTE = "00000000-0000-0000-0003-000000000001";
const SELLO = Date.now();

test("se redacta el acta, se firma y la decisión se aplica", async ({ page }) => {
  const c = await insertar<{ id: string }>("candidaturas", {
    cohort_id: COHORTE,
    nombre: `Comité Prueba ${SELLO}`,
    contacto_nombre: "Agustina Prueba",
    contacto_email: `e2e.comite.${SELLO}@ejemplo.test`,
    estado: "comite",
    estado_declarado: "mvp_sin_piloto",
  });
  // En el acta se identifica a cada miembro con nombre y apellidos
  const [admin] = await consultar<{ full_name: string; last_name: string | null }>(
    "profiles",
    { email: `eq.${USUARIOS.admin}` },
    "full_name,last_name",
  );
  const nombreAdmin = [admin.full_name, admin.last_name].filter(Boolean).join(" ");

  try {
    await entrarComo(page, USUARIOS.admin, `/embudo/${c.id}`);
    await page.getByText("Redactar el acta del comité de preselección").click();
    const acta = page.locator("form", { has: page.locator('textarea[name="resumen"]') });

    await acta.getByLabel("Decisión").selectOption("preseleccionada");
    // El estadio sale el que declaró ella, con su programa; el comité lo confirma o lo cambia
    await expect(acta.getByText("Programa: Incubación · ella declaró MVP sin piloto")).toBeVisible();
    await expect(acta.getByLabel("Estadio")).toHaveValue("mvp_sin_piloto");

    await acta.getByLabel(nombreAdmin, { exact: true }).check();
    await acta.getByLabel("Resumen").fill("Equipo sólido y problema claro. Producto en MVP, sin facturar.");
    await acta.getByRole("button", { name: "Guardar el acta para firmar" }).click();

    await expect(page.getByText("0 de 1 firmas")).toBeVisible();
    await page.getByRole("button", { name: "Firmar el acta" }).click();
    await expect(page.getByText("Firmada por todos")).toBeVisible({ timeout: 15_000 });

    const [despues] = await consultar<{ estado: string; estado_verificado: string }>(
      "candidaturas",
      { id: `eq.${c.id}` },
      "estado, estado_verificado",
    );
    expect(despues).toEqual({ estado: "preseleccionada", estado_verificado: "mvp_sin_piloto" });

    const [cerrada] = await consultar<{ documento_id: string | null; cerrada_at: string | null; contenido_hash: string | null }>(
      "comite_actas",
      { candidatura_id: `eq.${c.id}` },
      "documento_id, cerrada_at, contenido_hash",
    );
    expect(cerrada.cerrada_at).toBeTruthy();
    expect(cerrada.documento_id).toBeTruthy();
    // Al cerrarla se guarda el hash de lo firmado
    expect(cerrada.contenido_hash).toMatch(/^[0-9a-f]{64}$/);
    await expect(page.getByText(/Acta del comité de preselección del/).first()).toBeVisible();

    // Dirección la regenera: PDF nuevo, el de antes se queda, el hash no cambia
    await page.getByRole("button", { name: "Regenerar el PDF" }).click();
    await expect(page.getByText("PDF regenerado. El de antes sigue en el expediente.")).toBeVisible({ timeout: 15_000 });
    const [rehecha] = await consultar<{ documento_id: string; contenido_hash: string }>(
      "comite_actas",
      { candidatura_id: `eq.${c.id}` },
      "documento_id, contenido_hash",
    );
    expect(rehecha.contenido_hash).toBe(cerrada.contenido_hash);
    expect(rehecha.documento_id).not.toBe(cerrada.documento_id);
    const docs = await consultar("candidatura_documentos", { candidatura_id: `eq.${c.id}`, nombre: "like.Acta del comité de preselección*" }, "id");
    expect(docs.length).toBe(2);
  } finally {
    await quitarFicheros("candidaturas", c.id);
    await borrar("candidaturas", { id: c.id });
  }
});

/**
 * De punta a punta sin mover nada a mano (REVISION, 25 dic): cada paso
 * avanza con la acción que lo cumple, y al firmarse el acta ella tiene su
 * cuenta y el correo, sin más clics.
 */
test("de presentada a preseleccionada con cuenta, sin un solo «Pasar a»", async ({ page }) => {
  const correo = `e2e.pasos.${SELLO}.${test.info().project.name}@ejemplo.test`;
  const nombre = `Pasos Solos ${SELLO} ${test.info().project.name}`;
  const c = await insertar<{ id: string }>("candidaturas", {
    cohort_id: COHORTE,
    nombre,
    contacto_nombre: "Agustina",
    contacto_apellidos: "Prueba",
    contacto_email: correo,
    estado: "presentada",
    estado_declarado: "facturando",
  });
  await insertar("nda_firmas", {
    candidatura_id: c.id,
    modo: "casilla",
    firmante_nombre: "Agustina Prueba",
    firmante_correo: correo,
    firmado_at: new Date().toISOString(),
  });
  const [admin] = await consultar<{ full_name: string; last_name: string | null }>("profiles", { email: `eq.${USUARIOS.admin}` }, "full_name,last_name");
  const nombreAdmin = [admin.full_name, admin.last_name].filter(Boolean).join(" ");
  const paso = async () => (await consultar<{ estado: string }>("candidaturas", { id: `eq.${c.id}` }, "estado"))[0].estado;

  try {
    // Abrirla
    await entrarComo(page, USUARIOS.admin, `/embudo/${c.id}`);
    await expect(page.getByText(/^Pasó a En revisión: .* abrió la ficha$/)).toBeVisible();
    await expect(page.getByRole("button", { name: /^Pasar a|^Mover/ })).toHaveCount(0);

    // Proponerle la reunión: el formulario tiene su prueba en `reuniones.spec.ts`
    const franja = (dias: number) => {
      const d = new Date(Date.now() + dias * 86_400_000);
      return { inicio: d.toISOString(), fin: new Date(d.getTime() + 1_800_000).toISOString() };
    };
    await insertar("candidatura_reuniones", {
      candidatura_id: c.id,
      estado: "propuesta",
      propuesta_de: "iwl",
      formato: "videollamada",
      enlace: "https://meet.test/x",
      franjas: [franja(3), franja(4)],
    });
    expect(await paso()).toBe("reunion");
    await page.reload();

    // El alta dice qué falta, y lleva a hacerlo
    const fila = (t: string) => page.locator("ol li").filter({ hasText: t });
    await expect(fila("Comité de preselección").filter({ hasText: "Falta el acta del comité de preselección" }).getByRole("link", { name: "Redactar el acta" })).toBeVisible();

    await page.getByText("Redactar el acta del comité de preselección").click();
    const acta = page.locator("form", { has: page.locator('textarea[name="resumen"]') });
    await acta.getByLabel("Decisión").selectOption("preseleccionada");
    await acta.getByLabel(nombreAdmin, { exact: true }).check();
    await acta.getByLabel("Resumen").fill("Equipo sólido y ya factura.");
    await acta.getByRole("button", { name: "Guardar el acta para firmar" }).click();
    await expect(page.getByText("0 de 1 firmas")).toBeVisible();
    expect(await paso()).toBe("comite");
    await expect(page.getByText(`Falta la firma de ${nombreAdmin}`)).toBeVisible();

    // La última firma: preseleccionada, con cuenta y con el correo enviado
    await page.getByRole("button", { name: "Firmar el acta" }).click();
    await expect(page.getByText("Firmada por todos")).toBeVisible({ timeout: 15_000 });
    expect(await paso()).toBe("preseleccionada");
    await expect(fila("Cuenta creada")).toContainText("Acceso enviado el");
    await expect(fila("Cuenta creada")).toContainText(correo);
    await expect(page.getByRole("button", { name: "Volver a enviar el acceso" })).toBeVisible();
    const [bienvenida] = await correosRecibidos(correo);
    expect(bienvenida.asunto).toBe(`Tu cuenta en la plataforma de IWL · ${nombre}`);
    expect(bienvenida.texto).toMatch(/Entrar y elegir mi contraseña: http/);

    const [k] = await consultar<{ company_id: string; profile_id: string }>("candidaturas", { id: `eq.${c.id}` }, "company_id, profile_id");
    expect(await consultar("company_members", { company_id: `eq.${k.company_id}`, profile_id: `eq.${k.profile_id}`, member_role: "eq.fundadora" }, "id")).toHaveLength(1);
  } finally {
    const [k] = await consultar<{ company_id: string | null }>("candidaturas", { id: `eq.${c.id}` }, "company_id");
    await quitarFicheros("candidaturas", c.id);
    await borrar("candidaturas", { id: c.id });
    if (k?.company_id) await borrar("companies", { id: k.company_id });
    await borrarCuenta(correo);
  }
});

test("un acta de descarte le manda el mensaje al firmarla", async ({ page }) => {
  const correo = `e2e.no.${SELLO}.${test.info().project.name}@ejemplo.test`;
  const c = await insertar<{ id: string }>("candidaturas", {
    cohort_id: COHORTE,
    nombre: `Descarte Acta ${SELLO}`,
    contacto_nombre: "Agustina",
    contacto_email: correo,
    estado: "comite",
    estado_declarado: "mvp_sin_piloto",
  });
  const texto = `Hola, Agustina: gracias por presentaros. Prueba ${SELLO}.`;
  try {
    const [admin] = await consultar<{ id: string }>("profiles", { email: `eq.${USUARIOS.admin}` }, "id");
    const acta = await insertar<{ id: string }>("comite_actas", {
      candidatura_id: c.id,
      resumen: "Todavía es pronto.",
      decision: "descartada",
      motivo: "Sin validación con clientes.",
      mensaje: texto,
    });
    await insertar("comite_firmas", { acta_id: acta.id, profile_id: admin.id });

    await entrarComo(page, USUARIOS.admin, `/embudo/${c.id}`);
    await page.getByRole("button", { name: "Firmar el acta" }).click();
    await expect(page.getByRole("heading", { name: "Descartada", exact: true })).toBeVisible({ timeout: 15_000 });
    const [recibido] = await correosRecibidos(correo);
    expect(recibido.texto).toContain(texto);
    // Ya salió: no queda botón para mandarlo otra vez
    await expect(page.getByRole("button", { name: "Enviarle el mensaje" })).toHaveCount(0);
  } finally {
    await quitarFicheros("candidaturas", c.id);
    await borrar("candidaturas", { id: c.id });
  }
});

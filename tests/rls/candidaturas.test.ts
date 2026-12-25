import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { USUARIOS, clienteAnonimo, clienteServicio, entrarComo, preseleccionar } from "./clientes";

/**
 * Quién ve el embudo de selección.
 *
 * Aquí hay nombres de startups que no entraron y los motivos por los que se
 * descartaron. Eso no sale del equipo de IWL: ni una fundadora, ni un
 * revisor de Niage, ni desde luego quien no ha entrado.
 *
 * Y la otra mitad: el formulario público tiene que poder escribir una
 * candidatura sin cuenta, y solo eso.
 */

describe("el embudo solo lo ve IWL", () => {
  it("la dirección ve las candidaturas", async () => {
    const iwl = await entrarComo(USUARIOS.admin);
    const { data } = await iwl.from("candidaturas").select("id, nombre");
    expect(data?.length ?? 0).toBeGreaterThan(0);
  });

  it("el equipo de IWL también", async () => {
    const equipo = await entrarComo(USUARIOS.equipoIwl);
    const { data } = await equipo.from("candidaturas").select("id");
    expect(data?.length ?? 0).toBeGreaterThan(0);
  });

  it("una fundadora no ve ninguna", async () => {
    const fundadora = await entrarComo(USUARIOS.fundadoraMarea);
    const { data } = await fundadora.from("candidaturas").select("id");
    expect(data).toEqual([]);
  });

  it("un revisor de Niage tampoco", async () => {
    /*
     * Niage hace el due diligence técnico de las compañías que ya están
     * dentro. A quién se descartó en comité no tiene por qué llegarle.
     */
    const revisor = await entrarComo(USUARIOS.revisorMareaRaiz);
    const { data } = await revisor.from("candidaturas").select("id");
    expect(data).toEqual([]);
  });

  it("quien no ha entrado, menos todavía", async () => {
    const anonimo = clienteAnonimo();
    const { data } = await anonimo.from("candidaturas").select("id");
    expect(data ?? []).toEqual([]);
  });

  it("una fundadora no puede escribir una", async () => {
    const fundadora = await entrarComo(USUARIOS.fundadoraMarea);
    const { error } = await fundadora.from("candidaturas").insert({
      cohort_id: "00000000-0000-0000-0003-000000000001",
      nombre: "Intento",
      contacto_nombre: "Alguien",
      contacto_email: "alguien@ejemplo.test",
    });
    expect(error).not.toBeNull();
  });

  it("los motivos de descarte tampoco se filtran por los eventos", async () => {
    const fundadora = await entrarComo(USUARIOS.fundadoraMarea);
    const { data } = await fundadora.from("candidatura_eventos").select("id");
    expect(data).toEqual([]);
  });
});

describe("el formulario público", () => {
  beforeAll(async () => {
    // La convocatoria tiene que estar abierta para que admita nada
    await clienteServicio()
      .from("cohorts")
      .update({ convocatoria_abierta: true, convocatoria_cierra: null })
      .eq("id", "00000000-0000-0000-0003-000000000001");
  });

  // Presentarse —NDA, candidatura y filtro— se prueba en `presentarse.test.ts`

  it("y la convocatoria que se enseña no cuenta lo que no es asunto suyo", async () => {
    /*
     * `cohorts` lleva el objetivo de invertibles de la cohorte. Quien se
     * presenta ve el nombre, la fecha de cierre y el texto, y nada más.
     */
    await clienteServicio()
      .from("cohorts")
      .update({ convocatoria_abierta: true })
      .eq("id", "00000000-0000-0000-0003-000000000001");

    const anonimo = clienteAnonimo();
    const { data } = await anonimo.rpc("convocatoria_abierta");
    const fila = (data as Record<string, unknown>[])?.[0];

    expect(Object.keys(fila ?? {}).sort()).toEqual(["cierra", "nombre", "texto"]);

    const directo = await anonimo.from("cohorts").select("investable_target");
    expect(directo.data ?? []).toEqual([]);
  });
});

describe("qué ve la candidata", () => {
  /*
   * Las dos puertas: el enlace privado mientras no tiene cuenta, y la sesión
   * desde que firma el NDA. Lo que importa aquí es lo que NO se enseña.
   */

  it("el enlace privado deja ver el estado, pero en cuatro momentos", async () => {
    const servicio = clienteServicio();
    const { data: c } = await servicio
      .from("candidaturas")
      .select("token")
      .eq("id", "00000000-0000-0000-0005-000000000004") // en comité
      .single();

    const anonimo = clienteAnonimo();
    const { data } = await anonimo.rpc("ver_candidatura", {
      p_token: c!.token,
    });
    const vista = (data as Record<string, unknown>[])?.[0];

    /*
     * Está en comité, pero se le dice «en estudio». El punto exacto del
     * proceso interno no le aporta nada y sí invita a interpretar silencios.
     */
    expect(vista?.momento).toBe("en_estudio");
    expect(vista?.nombre).toBe("Ámbar Educación");
  });

  it("y no deja ver nada de lo que es asunto de IWL", async () => {
    const servicio = clienteServicio();
    const { data: c } = await servicio
      .from("candidaturas")
      .select("token")
      .eq("id", "00000000-0000-0000-0005-000000000004")
      .single();

    const anonimo = clienteAnonimo();
    const { data } = await anonimo.rpc("ver_candidatura", {
      p_token: c!.token,
    });
    const vista = (data as Record<string, unknown>[])?.[0] ?? {};

    /*
     * Lo que se comprueba es que no se escapa nada de IWL, enumerado a
     * mano: así, el día que alguien añada un campo a la función, esta
     * prueba le obliga a mirar si ese campo es asunto de la candidata.
     */
    for (const prohibido of [
      "estado",
      "equity_pct",
      "aportacion_propuesta",
      "notas",
      "descartada_motivo",
      "descartada_desde",
      "estado_verificado",
      "cohort_id",
      "company_id",
      "contacto_email",
      "token",
    ]) {
      expect(Object.keys(vista)).not.toContain(prohibido);
    }

    // Y la lista entera, para que añadir uno sin querer se note
    expect(Object.keys(vista).sort()).toEqual([
      "contacto_cargo",
      "contacto_telefono",
      "convocatoria",
      /*
       * `en_diligencia` dice solo si el proceso está en el tramo en que se
       * piden documentos. No es el paso exacto —eso sigue siendo asunto de
       * IWL—, es lo que necesita la pantalla para no enseñarle una lista de
       * deberes cuando la candidatura ha vuelto atrás.
       */
      "en_diligencia",
      "enlaces",
      "equipo_personas",
      "estado_declarado",
      "id",
      "le_toca_a_ella",
      "liderazgo_femenino_pct",
      "momento",
      "nombre",
      "one_liner",
      "pais",
      "presentada_on",
      "puede_subir",
      "sector",
      "website",
    ]);
  });

  it("una descartada no lee su motivo de descarte", async () => {
    /*
     * El motivo está escrito para decidir, no para comunicar. Decírselo es
     * una conversación, no un campo de una pantalla.
     */
    const servicio = clienteServicio();
    const { data: c } = await servicio
      .from("candidaturas")
      .select("token, descartada_motivo")
      .eq("id", "00000000-0000-0000-0005-000000000006")
      .single();

    expect(c!.descartada_motivo).toBeTruthy();

    const anonimo = clienteAnonimo();
    const { data } = await anonimo.rpc("ver_candidatura", {
      p_token: c!.token,
    });
    const vista = (data as Record<string, unknown>[])?.[0];

    expect(vista?.momento).toBe("cerrada");
    expect(vista?.puede_subir).toBe(false);
    expect(JSON.stringify(vista)).not.toContain("perfil técnico");
  });

  it("un testigo inventado no devuelve nada", async () => {
    const anonimo = clienteAnonimo();
    const { data } = await anonimo.rpc("ver_candidatura", {
      p_token: "esto-no-es-un-testigo-de-verdad-aaaa",
    });
    expect(data ?? []).toEqual([]);
  });

  it("con el enlace se puede añadir material, y solo eso", async () => {
    const servicio = clienteServicio();
    const { data: c } = await servicio
      .from("candidaturas")
      .select("token")
      .eq("id", "00000000-0000-0000-0005-000000000001")
      .single();

    const anonimo = clienteAnonimo();
    const { error: fallo } = await anonimo.rpc("anadir_enlace_con_token", {
      p_token: c!.token,
      p_titulo: "Pitch actualizado",
      p_url: "https://drive.test/nuevo",
    });
    expect(fallo).toBeNull();

    /*
     * Pero no puede tocar la candidatura.
     *
     * Y lo que se comprueba es el efecto, no el error: una escritura que RLS
     * no deja pasar afecta a cero filas, y eso PostgREST lo devuelve como
     * correcto. Esperar un error aquí daba un test que pasaba por el motivo
     * equivocado el día que la política desapareciera.
     */
    await anonimo
      .from("candidaturas")
      .update({ estado: "preseleccionada" })
      .eq("id", "00000000-0000-0000-0005-000000000001");

    const { data: despues } = await servicio
      .from("candidaturas")
      .select("estado")
      .eq("id", "00000000-0000-0000-0005-000000000001")
      .single();
    expect(despues?.estado).toBe("presentada");

    await servicio
      .from("candidatura_enlaces")
      .delete()
      .eq("url", "https://drive.test/nuevo");
  });

  it("una dirección que no es http no entra", async () => {
    const servicio = clienteServicio();
    const { data: c } = await servicio
      .from("candidaturas")
      .select("token")
      .eq("id", "00000000-0000-0000-0005-000000000001")
      .single();

    const anonimo = clienteAnonimo();
    const { error: fallo } = await anonimo.rpc("anadir_enlace_con_token", {
      p_token: c!.token,
      p_titulo: "Trampa",
      p_url: "javascript:alert(1)",
    });
    expect(fallo).not.toBeNull();
  });

  it("al darle cuenta, el enlace deja de valer", async () => {
    /*
     * Es la razón de pasar de enlace a cuenta: una dirección se reenvía y no
     * se puede retirar, y a partir del NDA lo que entrega es sensible.
     */
    const servicio = clienteServicio();
    const candidatura = "00000000-0000-0000-0005-000000000005"; // en reunión

    const { data: antes } = await servicio
      .from("candidaturas")
      .select("token")
      .eq("id", candidatura)
      .single();

    const anonimo = clienteAnonimo();
    const { data: visible } = await anonimo.rpc("ver_candidatura", {
      p_token: antes!.token,
    });
    expect((visible as unknown[])?.length).toBe(1);

    // Se le da cuenta, con el camino que usa la aplicación
    const iwl = await entrarComo(USUARIOS.admin);
    const { data: perfil } = await servicio
      .from("profiles")
      .select("id")
      .eq("email", "fundadora@raiz.test")
      .single();

    const { error: fallo } = await iwl.rpc("dar_acceso_candidatura", {
      p_candidatura: candidatura,
      p_profile: perfil!.id,
    });
    expect(fallo).toBeNull();

    const { data: despues } = await anonimo.rpc("ver_candidatura", {
      p_token: antes!.token,
    });
    expect(despues ?? []).toEqual([]);

    // Se deja como estaba
    await servicio
      .from("candidaturas")
      .update({ profile_id: null, token_anulado_at: null })
      .eq("id", candidatura);
    await servicio
      .from("profiles")
      .update({ role: "fundadora" })
      .eq("id", perfil!.id);
  });
});

describe("lo entregado en la selección llega a la compañía", () => {
  /*
   * El primer principio del proyecto es que un dato se introduce una vez.
   * Al preseleccionarla, la compañía estrena el mismo checklist que la candidata ya
   * entregó; si no se viera lo entregado, se le pediría dos veces.
   *
   * No se copia nada: la ficha de la compañía lee del expediente de su
   * candidatura. Lo que hay que comprobar es que el equipo de la compañía
   * llega a ese expediente, y que el de las candidaturas que no firmaron
   * sigue siendo solo de IWL.
   */
  let candidatura = "";
  let companyId: string | null = null;
  let documentoId: string | null = null;

  beforeAll(async () => {
    const servicio = clienteServicio();
    const { data: c } = await servicio
      .from("candidaturas")
      .insert({
        cohort_id: "00000000-0000-0000-0003-000000000001",
        nombre: `RLS Expediente ${Date.now()}`,
        contacto_nombre: "Alba",
        contacto_email: `rls.expediente.${Date.now()}@ejemplo.test`,
        estado: "comite",
      })
      .select("id")
      .single();
    candidatura = c!.id;

    /*
     * Una candidatura de antes, con su lista: hoy ya no se crea, pero las
     * que la tienen la conservan, y su compañía tiene que seguir viendo lo
     * que entregaron. La petición se pone a mano, como la dejó el sistema
     * de entonces.
     */
    const { data: plantilla } = await servicio
      .from("dd_item_templates")
      .select("id, title")
      .eq("code", "sl_escritura")
      .single();
    const { data: peticion } = await servicio
      .from("candidatura_peticiones")
      .insert({
        candidatura_id: candidatura,
        item_template_id: plantilla!.id,
        area: "Societario y legal",
        titulo: plantilla!.title,
        obligatoria: true,
        orden: 1,
      })
      .select("id, item_template_id")
      .single();

    const { data: doc } = await servicio
      .from("candidatura_documentos")
      .insert({
        candidatura_id: candidatura,
        peticion_id: peticion!.id,
        nombre: "escritura.pdf",
        storage_path: `${candidatura}/escritura.pdf`,
      })
      .select("id")
      .single();
    documentoId = doc!.id;

    // Y la preseleccionan: nace su compañía, que es la que lee su expediente
    companyId = await preseleccionar(candidatura);
  });

  afterAll(async () => {
    // Suya y no de la semilla: un acta cerrada no se quita, se va con su candidatura
    const servicio = clienteServicio();
    await servicio.from("candidaturas").delete().eq("id", candidatura);
    if (companyId) await servicio.from("companies").delete().eq("id", companyId);
  });

  it("la compañía ve lo que entregó siendo candidatura", async () => {
    const iwl = await entrarComo(USUARIOS.admin);
    const { data } = await iwl
      .from("documentos_de_seleccion")
      .select("*")
      .eq("company_id", companyId!);

    expect(data?.length).toBe(1);
    expect(data?.[0].nombre).toBe("escritura.pdf");
    // Y sabe a qué punto del checklist responde
    expect(data?.[0].item_template_id).toBeTruthy();
  });

  it("y su equipo fundador también, aunque no fuera quien lo subió", async () => {
    const servicio = clienteServicio();
    const { data: fundadora } = await servicio
      .from("profiles")
      .select("id")
      .eq("email", "fundadora@marea.test")
      .single();

    await servicio.from("company_members").insert({
      company_id: companyId,
      profile_id: fundadora!.id,
      member_role: "fundadora",
    });

    const equipo = await entrarComo(USUARIOS.fundadoraMarea);
    const { data } = await equipo
      .from("candidatura_documentos")
      .select("id")
      .eq("id", documentoId!);

    expect(data?.length).toBe(1);

    await servicio
      .from("company_members")
      .delete()
      .eq("company_id", companyId)
      .eq("profile_id", fundadora!.id);
  });

  it("pero el expediente de una sin compañía sigue siendo solo de IWL", async () => {
    /*
     * Es la mitad importante de esta política: abrir el expediente al
     * equipo de la compañía no puede abrir de paso el de las candidaturas
     * que se quedaron por el camino.
     */
    const servicio = clienteServicio();
    const { data: doc } = await servicio
      .from("candidatura_documentos")
      .insert({
        candidatura_id: "00000000-0000-0000-0005-000000000001", // sin compañía
        nombre: "no-deberia-verse.pdf",
        storage_path: `00000000-0000-0000-0005-000000000001/no.pdf`,
      })
      .select("id")
      .single();

    const fundadora = await entrarComo(USUARIOS.fundadoraMarea);
    const { data } = await fundadora
      .from("candidatura_documentos")
      .select("id")
      .eq("id", doc!.id);

    expect(data ?? []).toEqual([]);

    await servicio.from("candidatura_documentos").delete().eq("id", doc!.id);
  });
});

describe("candidaturas de demostración", () => {
  /*
   * Marcar una como demostración la saca de los números del embudo, y eso
   * es de la dirección, igual que con las compañías. Se prueba entrando
   * como el equipo, que sí puede editar candidaturas: con una fundadora la
   * prueba pasaría por RLS, sin llegar al guardián.
   */
  it("el equipo de IWL no la marca", async () => {
    const servicio = clienteServicio();
    const { data: una } = await servicio
      .from("candidaturas")
      .select("id, is_demo")
      .eq("is_demo", false)
      .order("id")
      .limit(1)
      .single();

    const equipo = await entrarComo(USUARIOS.equipoIwl);
    const { error } = await equipo
      .from("candidaturas")
      .update({ is_demo: true })
      .eq("id", una!.id);

    expect(error?.message).toMatch(/dirección/);

    const { data: despues } = await servicio
      .from("candidaturas")
      .select("is_demo")
      .eq("id", una!.id)
      .single();
    expect(despues!.is_demo).toBe(false);
  });

  it("la dirección sí, y la vista del embudo lo ve", async () => {
    const servicio = clienteServicio();
    const { data: una } = await servicio
      .from("candidaturas")
      .select("id, is_demo")
      .eq("is_demo", false)
      .order("id")
      .limit(1)
      .single();

    const iwl = await entrarComo(USUARIOS.admin);
    try {
      const { error } = await iwl
        .from("candidaturas")
        .update({ is_demo: true })
        .eq("id", una!.id);
      expect(error).toBeNull();

      // La vista se recreó para llevar la columna: sin ella, contaría
      const { data: fila } = await iwl
        .from("embudo_candidaturas")
        .select("is_demo")
        .eq("id", una!.id)
        .single();
      expect(fila!.is_demo).toBe(true);
    } finally {
      await servicio.from("candidaturas").update({ is_demo: false }).eq("id", una!.id);
    }
  });
});

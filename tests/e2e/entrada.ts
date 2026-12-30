import { execFileSync } from "node:child_process";
import type { Locator, Page } from "@playwright/test";

/**
 * Entrada en la aplicación para los tests de interfaz.
 *
 * Se pide a Supabase un enlace de entrada con la clave de servicio y se abre,
 * que es exactamente lo que hace una persona al recibir su correo. No se
 * inyectan cookies a mano: así el test también cubre el proxy y la ruta de
 * confirmación.
 */

let cache: { url: string; clave: string } | null = null;

function supabase() {
  if (cache) return cache;

  const salida = execFileSync("npx", ["supabase", "status", "-o", "env"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });

  const leer = (clave: string) =>
    salida.match(new RegExp(`^${clave}="?([^"\\n]+)"?$`, "m"))?.[1] ?? "";

  cache = { url: leer("API_URL"), clave: leer("SERVICE_ROLE_KEY") };
  return cache;
}

/**
 * La guía, por vista: lo que hace `entrarComo` antes de entrar, para las
 * pruebas que entran por el formulario. Solo si no estaba marcada.
 */
export async function darGuiaPorVista(email: string): Promise<void> {
  await actualizar("profiles", { email: `eq.${email}`, guia_vista_at: "is.null" }, { guia_vista_at: new Date().toISOString() });
}

export async function entrarComo(page: Page, email: string, destino = "/", { guiaVista = true } = {}) {
  const { url, clave } = supabase();

  /*
   * La guía se abre sola la primera vez que alguien llega a `/` (REVISION,
   * 13 nov). Las pruebas no prueban eso —lo prueba `guia.spec.ts`, con
   * una cuenta suya—, así que la dan por vista antes de entrar. Es lo que
   * habría pasado tras la primera visita, y no cambia nada más del perfil.
   */
  if (guiaVista) await darGuiaPorVista(email);

  const respuesta = await fetch(`${url}/auth/v1/admin/generate_link`, {
    method: "POST",
    headers: {
      apikey: clave,
      Authorization: `Bearer ${clave}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ type: "magiclink", email }),
  });

  const { action_link } = (await respuesta.json()) as { action_link?: string };

  if (!action_link) {
    throw new Error(`Supabase no ha devuelto enlace de entrada para ${email}`);
  }

  /*
   * El enlace tiene que volver al servidor de las pruebas, que no es el de
   * desarrollo: corren contra una compilación de producción en otro puerto.
   */
  const base = process.env.BASE_URL ?? "http://localhost:3100";

  const enlace = new URL(action_link);
  enlace.searchParams.set(
    "redirect_to",
    `${base}/auth/confirmar?siguiente=${encodeURIComponent(destino)}`,
  );

  /*
   * El primer salto —el enlace de Supabase, que redirige a la aplicación con
   * la sesión— se hace desde aquí y no desde el navegador.
   *
   * Hecho por el navegador era una redirección entre dos orígenes
   * (127.0.0.1:54321 → localhost:3100), y WebKit se quedaba colgado en ella
   * de vez en cuando: una prueba de redirección de un segundo llegó a
   * tardar 8,5 minutos, cada pasada en una prueba distinta. Al navegador
   * solo le llega ya la dirección de la aplicación.
   */
  const salto = await fetch(enlace.toString(), { redirect: "manual" });
  const destinoConSesion = salto.headers.get("location");
  if (!destinoConSesion) {
    throw new Error(`El enlace de entrada de ${email} no ha redirigido (${salto.status})`);
  }
  await page.goto(destinoConSesion);

  /*
   * Hasta que la sesión aterriza de verdad, no antes.
   *
   * Se esperaba solo a salir de `/auth/`, y con `destino` por defecto eso
   * deja a la página en `/`, que es el repartidor: redirige a `/cartera`
   * o a `/proyecto` según el papel. Esa segunda redirección seguía en
   * marcha cuando la prueba pedía su ruta, y en WebKit eso aborta la
   * navegación con «interrupted by another navigation».
   *
   * Chromium la seguía en silencio, así que el fallo solo existía en
   * Safari —y afectó a trece pruebas, todas las que comprueban que
   * alguien **no** llega a una ruta, que son justo las que piden rutas
   * que redirigen.
   */
  await page.waitForURL(
    (u) => !u.pathname.startsWith("/auth/") && u.pathname !== "/",
  );
  await page.waitForLoadState("domcontentloaded");
}

export const USUARIOS = {
  admin: "admin@iwl.test",
  equipoIwl: "programa@iwl.test",
  fundadoraMarea: "fundadora@marea.test",
  fundadoraVega: "fundadora@vega.test",
  revisorMarea: "revisor@niage.test",
  revisorVega: "revisor2@niage.test",
} as const;

/**
 * Borra filas con la clave de servicio.
 *
 * Los tests de interfaz no reinician la base, así que los que crean cosas
 * tienen que dejarla como estaba o no pasan dos veces seguidas. Se usa solo
 * para preparar y limpiar, nunca para comprobar: con la clave de servicio no
 * se aplica Row Level Security y el test no probaría nada.
 */
export async function borrar(
  tabla: string,
  filtro: Record<string, string>,
): Promise<void> {
  const { url, clave } = supabase();
  const consulta = new URLSearchParams(
    Object.entries(filtro).map(([k, v]) => [k, `eq.${v}`]),
  );

  const respuesta = await fetch(`${url}/rest/v1/${tabla}?${consulta}`, {
    method: "DELETE",
    headers: {
      apikey: clave,
      Authorization: `Bearer ${clave}`,
      Prefer: "return=minimal",
    },
  });

  if (!respuesta.ok) {
    throw new Error(
      `No se ha podido limpiar ${tabla}: ${respuesta.status} ${await respuesta.text()}`,
    );
  }
}

export const COMPANIAS = {
  marea: "00000000-0000-0000-0004-000000000001",
  vega: "00000000-0000-0000-0004-000000000002",
  raiz: "00000000-0000-0000-0004-000000000003",
} as const;

/**
 * Deja un ajuste de plataforma como estaba, con la clave de servicio.
 *
 * Las pruebas que tocan configuración la restauraban volviendo a usar el
 * mismo formulario que estaban probando. Si el test se cortaba a mitad, el
 * valor quedaba cambiado y la siguiente pasada fallaba por un motivo que no
 * tenía nada que ver con lo que se quería comprobar. Restaurar por fuera del
 * camino que se prueba es lo único que hace la suite repetible.
 */
export async function ajustar(
  clave: string,
  valor: Record<string, number>,
): Promise<void> {
  const { url, clave: servicio } = supabase();

  const respuesta = await fetch(
    `${url}/rest/v1/platform_settings?key=eq.${clave}`,
    {
      method: "PATCH",
      headers: {
        apikey: servicio,
        Authorization: `Bearer ${servicio}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ value: valor }),
    },
  );

  if (!respuesta.ok) {
    throw new Error(
      `No se ha podido restaurar ${clave}: ${respuesta.status} ${await respuesta.text()}`,
    );
  }
}

/** Los valores de fábrica de lo que las pruebas tocan */
export const AJUSTES_BASE = {
  umbrales_invertible: {
    score_tecnico_minimo: 80,
    score_preparacion_minimo: 80,
    runway_minimo_meses: 6,
  },
  pesos_madurez: {
    tecnologia: 30,
    gobierno: 20,
    plan: 20,
    traccion: 20,
    solidez: 10,
  },
} as const;

/**
 * Deja filas como estaban, con la clave de servicio.
 *
 * Igual que `ajustar`, pero para cualquier tabla: las pruebas que archivan o
 * editan una compañía tienen que poder restaurarla por fuera del camino que
 * están probando, o la siguiente pasada falla por lo que dejó la anterior.
 */
export async function actualizar(
  tabla: string,
  filtro: Record<string, string>,
  valores: Record<string, unknown>,
): Promise<void> {
  const { url, clave } = supabase();
  const consulta = new URLSearchParams(
    Object.entries(filtro).map(([k, v]) => [k, v]),
  );

  const respuesta = await fetch(`${url}/rest/v1/${tabla}?${consulta}`, {
    method: "PATCH",
    headers: {
      apikey: clave,
      Authorization: `Bearer ${clave}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(valores),
  });

  if (!respuesta.ok) {
    throw new Error(
      `No se ha podido actualizar ${tabla}: ${respuesta.status} ${await respuesta.text()}`,
    );
  }
}

/**
 * Borra una cuenta entera, con su perfil.
 *
 * Las pruebas que dan de alta a alguien dejaban la cuenta puesta: al cabo de
 * unas cuantas pasadas, el desplegable de asignar tenía nueve «Persona de
 * prueba» y encontrar a alguien de verdad era imposible. Borrar un perfil no
 * basta, porque la cuenta vive en `auth.users`.
 */
export async function borrarCuenta(correo: string): Promise<void> {
  const { url, clave } = supabase();

  const respuesta = await fetch(
    `${url}/rest/v1/profiles?email=eq.${encodeURIComponent(correo)}&select=id`,
    { headers: { apikey: clave, Authorization: `Bearer ${clave}` } },
  );

  const filas = (await respuesta.json()) as { id: string }[];

  for (const { id } of filas) {
    // Lo que firmó un mentor se va con su cuenta, pero su rastro en la actividad no
    for (const d of await consultar<{ id: string }>("mentor_documentos", { profile_id: `eq.${id}` }, "id")) {
      await borrar("activity_log", { entity: "mentor_documentos", entity_id: d.id });
    }
    await fetch(`${url}/auth/v1/admin/users/${id}`, {
      method: "DELETE",
      headers: { apikey: clave, Authorization: `Bearer ${clave}` },
    });
  }
}

/**
 * Lee filas con la clave de servicio.
 *
 * Para cuando una prueba necesita un dato que la pantalla no enseña —el
 * testigo del enlace privado de una candidatura, por ejemplo— y tiene que
 * sacarlo por fuera del camino que está probando.
 */
export async function consultar<T = Record<string, unknown>>(
  tabla: string,
  filtro: Record<string, string>,
  columnas = "*",
): Promise<T[]> {
  const { url, clave } = supabase();
  const consulta = new URLSearchParams({
    ...Object.fromEntries(Object.entries(filtro).map(([k, v]) => [k, v])),
    select: columnas,
  });

  const respuesta = await fetch(`${url}/rest/v1/${tabla}?${consulta}`, {
    headers: { apikey: clave, Authorization: `Bearer ${clave}` },
  });

  if (!respuesta.ok) {
    throw new Error(
      `No se ha podido leer ${tabla}: ${respuesta.status} ${await respuesta.text()}`,
    );
  }

  return respuesta.json() as Promise<T[]>;
}

/**
 * Los ficheros que hay en un sitio del almacenamiento.
 *
 * Postgres no sabe de Storage: un `delete` arrastra filas por sus claves
 * ajenas y deja los ficheros donde estaban. Para comprobar que una limpieza
 * se los llevó hay que preguntárselo al almacenamiento, no a la base.
 */
export async function ficherosEn(
  bucket: string,
  prefijo: string,
): Promise<string[]> {
  const { url, clave } = supabase();

  const respuesta = await fetch(`${url}/storage/v1/object/list/${bucket}`, {
    method: "POST",
    headers: {
      apikey: clave,
      Authorization: `Bearer ${clave}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prefix: prefijo, limit: 100 }),
  });

  if (!respuesta.ok) {
    throw new Error(
      `No se ha podido listar ${bucket}/${prefijo}: ${respuesta.status} ${await respuesta.text()}`,
    );
  }

  const ficheros = (await respuesta.json()) as Array<{ name: string }>;
  return ficheros.map((f) => f.name);
}

/** Descarga un fichero del almacenamiento, para comprobar lo que se guardó */
export async function descargarFichero(bucket: string, ruta: string): Promise<Buffer> {
  const { url, clave } = supabase();
  const respuesta = await fetch(`${url}/storage/v1/object/${bucket}/${ruta}`, {
    headers: { apikey: clave, Authorization: `Bearer ${clave}` },
  });
  if (!respuesta.ok) {
    throw new Error(`No se ha podido descargar ${bucket}/${ruta}: ${respuesta.status}`);
  }
  return Buffer.from(await respuesta.arrayBuffer());
}

/** Borra ficheros concretos, para limpiar solo lo que subió la prueba */
export async function quitarFicherosSueltos(bucket: string, rutas: string[]): Promise<void> {
  if (!rutas.length) return;
  const { url, clave } = supabase();
  await fetch(`${url}/storage/v1/object/${bucket}`, {
    method: "DELETE",
    headers: { apikey: clave, Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
    body: JSON.stringify({ prefixes: rutas }),
  });
}

/**
 * Vacía una carpeta de Storage entera, con sus subcarpetas: el data room
 * guarda `<compañía>/<área>/<documento>/<fichero>`, y listar solo devuelve
 * un nivel. Para limpiar lo que dejó una compañía creada por la prueba.
 */
export async function vaciarCarpeta(bucket: string, prefijo: string): Promise<void> {
  const { url, clave } = supabase();
  const cab = { apikey: clave, Authorization: `Bearer ${clave}`, "Content-Type": "application/json" };
  const rutas: string[] = [];
  const pendientes = [prefijo.replace(/\/$/, "")];
  while (pendientes.length) {
    const carpeta = pendientes.pop()!;
    const r = await fetch(`${url}/storage/v1/object/list/${bucket}`, {
      method: "POST",
      headers: cab,
      body: JSON.stringify({ prefix: carpeta, limit: 1000, offset: 0 }),
    });
    if (!r.ok) continue;
    for (const e of (await r.json()) as { name: string; id: string | null }[]) {
      (e.id === null ? pendientes : rutas).push(`${carpeta}/${e.name}`);
    }
  }
  if (rutas.length) await quitarFicherosSueltos(bucket, rutas);
}

/**
 * Deja un fichero en el almacenamiento, para montar el escenario de una
 * prueba. El tipo importa: los buckets rechazan lo que no esperan —el de
 * logos solo admite imágenes—, así que va como argumento y no fijo.
 */
export async function subirFichero(
  bucket: string,
  ruta: string,
  contenido: Uint8Array,
  tipo: string,
): Promise<void> {
  const { url, clave } = supabase();

  const respuesta = await fetch(`${url}/storage/v1/object/${bucket}/${ruta}`, {
    method: "POST",
    headers: {
      apikey: clave,
      Authorization: `Bearer ${clave}`,
      "Content-Type": tipo,
    },
    body: new Blob([contenido as BlobPart], { type: tipo }),
  });

  if (!respuesta.ok) {
    throw new Error(
      `No se ha podido subir ${bucket}/${ruta}: ${respuesta.status} ${await respuesta.text()}`,
    );
  }
}

/**
 * Crea una fila con la clave de servicio y la devuelve.
 *
 * Para preparar lo que una prueba necesita sin pasar por la pantalla que
 * no está probando. Lo que se cree así se borra en el `finally` de la
 * prueba: crear y no limpiar es dejarle basura a la siguiente pasada.
 */
export async function insertar<T = Record<string, unknown>>(
  tabla: string,
  fila: Record<string, unknown>,
): Promise<T> {
  const { url, clave } = supabase();
  const respuesta = await fetch(`${url}/rest/v1/${tabla}`, {
    method: "POST",
    headers: {
      apikey: clave,
      Authorization: `Bearer ${clave}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify(fila),
  });

  if (!respuesta.ok) {
    throw new Error(
      `No se ha podido crear en ${tabla}: ${respuesta.status} ${await respuesta.text()}`,
    );
  }

  const [creada] = (await respuesta.json()) as T[];
  return creada;
}

/**
 * Rellena la situación societaria de un formulario de alta o de firma.
 *
 * Es obligatoria desde que Siren entró sin sociedad. Constituida es la que
 * menos arrastra —ni hito de constituirla ni puntos que no aplican—, así
 * que es la que usan las pruebas que no van de esto.
 */
export async function elegirSituacion(
  formulario: Locator,
  situacion: "sin_constituir" | "en_constitucion" | "constituida" = "constituida",
): Promise<void> {
  await formulario.locator('select[name="situacion_societaria"]').selectOption(situacion);
  if (situacion === "en_constitucion") {
    await formulario.locator('input[name="constitucion_prevista"]').fill("2027-01-15");
  }
  if (situacion === "constituida") {
    await formulario.locator('select[name="forma_juridica"]').selectOption("sl");
    await formulario.locator('input[name="denominacion_social"]').fill("Sociedad de prueba SL");
    await formulario.locator('input[name="cif"]').fill("B00000000");
  }
}

/**
 * Quita del almacenamiento lo que una prueba subió bajo una carpeta.
 *
 * Borrar la fila no se lleva el fichero: Postgres no sabe de Storage. Lo
 * que la prueba creó se borra entero, ficheros incluidos.
 */
export async function quitarFicheros(bucket: string, carpeta: string): Promise<void> {
  const { url, clave } = supabase();
  const cab = { apikey: clave, Authorization: `Bearer ${clave}`, "Content-Type": "application/json" };
  const lista = await fetch(`${url}/storage/v1/object/list/${bucket}`, {
    method: "POST",
    headers: cab,
    body: JSON.stringify({ prefix: carpeta, limit: 1000, offset: 0 }),
  });
  if (!lista.ok) return;
  const rutas = ((await lista.json()) as { name: string; id: string | null }[])
    .filter((e) => e.id !== null)
    .map((e) => `${carpeta}/${e.name}`);
  if (!rutas.length) return;
  await fetch(`${url}/storage/v1/object/${bucket}`, {
    method: "DELETE",
    headers: cab,
    body: JSON.stringify({ prefixes: rutas }),
  });
}

/**
 * Crea una cuenta con el correo confirmado, para preparar. Se borra con
 * `borrarCuenta`: vive en `auth.users` y no se va con nada más.
 */
export async function crearCuenta(correo: string): Promise<string> {
  const { url, clave } = supabase();
  const respuesta = await fetch(`${url}/auth/v1/admin/users`, {
    method: "POST",
    headers: { apikey: clave, Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email: correo, password: crypto.randomUUID(), email_confirm: true }),
  });
  const cuerpo = (await respuesta.json()) as { id?: string; msg?: string };
  if (!cuerpo.id) throw new Error(`No se ha creado la cuenta ${correo}: ${cuerpo.msg ?? respuesta.status}`);
  return cuerpo.id;
}

/**
 * Pone una contraseña conocida a una cuenta que creó la plataforma. La
 * temporal no se enseña en ningún sitio (REVISION, 25 dic), así que para
 * entrar como ella se cambia por fuera; sigue teniendo que elegir la suya.
 */
export async function ponerClave(correo: string, password: string): Promise<void> {
  const { url, clave } = supabase();
  const [perfil] = await consultar<{ id: string }>("profiles", { email: `eq.${correo}` }, "id");
  if (!perfil) throw new Error(`No hay cuenta de ${correo}.`);
  // Cambiarla quita la marca de temporal, así que se vuelve a poner después
  for (const cuerpo of [{ password }, { app_metadata: { debe_cambiar_password: true } }]) {
    const respuesta = await fetch(`${url}/auth/v1/admin/users/${perfil.id}`, {
      method: "PUT",
      headers: { apikey: clave, Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
      body: JSON.stringify(cuerpo),
    });
    if (!respuesta.ok) throw new Error(`No se ha cambiado la contraseña de ${correo}: ${respuesta.status}`);
  }
  await actualizar("profiles", { id: `eq.${perfil.id}` }, { contrasena_cambiada_at: null });
}

/** Llama a una función de la base con la clave de servicio, para preparar */
export async function llamar(funcion: string, args: Record<string, unknown>): Promise<unknown> {
  const { url, clave } = supabase();
  const respuesta = await fetch(`${url}/rest/v1/rpc/${funcion}`, {
    method: "POST",
    headers: { apikey: clave, Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!respuesta.ok) throw new Error(`${funcion}: ${await respuesta.text()}`);
  const texto = await respuesta.text();
  return texto ? JSON.parse(texto) : null;
}

/**
 * Una candidatura preseleccionada con su compañía, por el camino de hoy: el
 * NDA aceptado con la casilla y el acta de preselección firmada, que es la
 * que crea la compañía. Firmada así, por la base, no se le crea la cuenta.
 */
export async function preseleccionar(candidaturaId: string): Promise<{ compania: string; slug: string }> {
  const [admin] = await consultar<{ id: string }>("profiles", { email: `eq.${USUARIOS.admin}` }, "id");
  const [c] = await consultar<{ contacto_nombre: string; contacto_email: string; estado_verificado: string | null }>(
    "candidaturas",
    { id: `eq.${candidaturaId}` },
    "contacto_nombre,contacto_email,estado_verificado",
  );
  await insertar("nda_firmas", {
    candidatura_id: candidaturaId,
    modo: "casilla",
    firmante_nombre: c.contacto_nombre,
    firmante_correo: c.contacto_email,
    firmado_at: new Date().toISOString(),
  });
  const acta = await insertar<{ id: string }>("comite_actas", {
    candidatura_id: candidaturaId,
    decision: "preseleccionada",
    resumen: "Comité de preselección de prueba",
    estadio: c.estado_verificado ?? "idea",
  });
  await insertar("comite_firmas", { acta_id: acta.id, profile_id: admin.id });
  await llamar("firmar_acta", { p_acta: acta.id, p_profile: admin.id, p_ip: "127.0.0.1", p_ua: "prueba" });
  const [con] = await consultar<{ company_id: string }>("candidaturas", { id: `eq.${candidaturaId}` }, "company_id");
  const [co] = await consultar<{ slug: string }>("companies", { id: `eq.${con.company_id}` }, "slug");
  return { compania: con.company_id, slug: co.slug };
}

/**
 * Los correos que ha recibido alguien en el buzón local (Mailpit), con su
 * texto. La plataforma entrega ahí en local y en las pruebas: nada sale a
 * internet. Espera un poco a que lleguen.
 */
export async function correosRecibidos(
  para: string,
  { esperar = 1 }: { esperar?: number } = {},
): Promise<{ asunto: string; texto: string; html: string; adjuntos: string[] }[]> {
  const base = process.env.MAILPIT_URL || "http://127.0.0.1:54324";
  for (let intento = 0; intento < 20; intento++) {
    const r = await fetch(`${base}/api/v1/search?query=${encodeURIComponent(`to:"${para}"`)}`);
    const { messages } = (await r.json()) as { messages: { ID: string; Subject: string }[] };
    if (messages.length >= esperar) {
      return Promise.all(
        messages.map(async (m) => {
          const d = (await (await fetch(`${base}/api/v1/message/${m.ID}`)).json()) as {
            Text: string;
            HTML: string;
            Attachments?: { FileName: string }[];
          };
          return { asunto: m.Subject, texto: d.Text, html: d.HTML, adjuntos: (d.Attachments ?? []).map((a) => a.FileName) };
        }),
      );
    }
    await new Promise((listo) => setTimeout(listo, 250));
  }
  return [];
}

/**
 * Quitar las sesiones que creó una prueba, con sus horas, su historia y
 * sus avisos. Una sesión no se borra —se anula con motivo—, ni con la
 * clave de servicio: para dejar la base como estaba, se quita por debajo
 * de los disparadores, y así se ve.
 */
export async function quitarSesiones(ids: string[]): Promise<void> {
  if (!ids.length) return;
  const { default: postgres } = await import("postgres");
  const sql = postgres(process.env.SUPABASE_DB_URL || "postgresql://postgres:postgres@127.0.0.1:54322/postgres", {
    max: 1,
    onnotice: () => {},
  });
  try {
    await sql.begin(async (tx) => {
      await tx`set local session_replication_role = replica`;
      await tx`delete from avisos where work_session_id = any(${ids}::uuid[])`;
      await tx`delete from session_events where session_id = any(${ids}::uuid[])`;
      await tx`delete from session_agreements where session_id = any(${ids}::uuid[])`;
      await tx`delete from contribution_hours where work_session_id = any(${ids}::uuid[])`;
      await tx`delete from work_sessions where id = any(${ids}::uuid[])`;
    });
  } finally {
    await sql.end();
  }
}

/**
 * En Personas y accesos: abre el menú ⋯ de alguien, elige una acción y
 * devuelve el panel que se abre.
 */
export async function accionPersona(page: Page, correo: string, accion: string): Promise<Locator> {
  const fila = page.locator("li").filter({ hasText: correo }).first();
  await fila.getByRole("button", { name: /^Acciones de/ }).click();
  await fila.getByRole("menuitem", { name: accion }).click();
  return page.getByRole("dialog");
}

/**
 * El modo pruebas (REVISION, 21 nov). En local está apagado, para que las
 * demás pruebas lean sus correos; aquí se enciende y se deja como estaba,
 * por fuera del camino que se prueba.
 */
export async function conModoPruebas<T>(hacer: () => Promise<T>): Promise<T> {
  const [antes] = await consultar<{ value: unknown }>("platform_settings", { key: "eq.correo_modo_pruebas" }, "value");
  await actualizar(
    "platform_settings",
    { key: "eq.correo_modo_pruebas" },
    { value: { activo: true, dominios: ["inceptionwlab.es", "niage.es"] } },
  );
  try {
    return await hacer();
  } finally {
    await actualizar("platform_settings", { key: "eq.correo_modo_pruebas" }, { value: antes.value });
  }
}

/**
 * El Acuerdo de un mentor, firmado por las dos partes. Sin él solo ve
 * `/tu-acuerdo` (REVISION, 28 dic), así que lo necesita cualquier prueba
 * que cree un mentor para mirar otra cosa.
 */
export async function conAcuerdoDeMentor(id: string): Promise<void> {
  const [[plantilla], [quien]] = await Promise.all([
    consultar<{ id: string }>("mentor_plantillas", { order: "version.desc", limit: "1" }, "id"),
    consultar<{ value: { profile_id: string } }>("platform_settings", { key: "eq.mentor_contrafirmante" }, "value"),
  ]);
  const documento = await llamar("firmar_documento_mentor", {
    p_profile: id,
    p_tipo: "acuerdo",
    p_plantilla: plantilla.id,
    p_texto: "Acuerdo de prueba",
    p_datos: { documento: "00000000T" },
    p_nombre: "Mentora",
    p_apellidos: "De Prueba",
    p_ip: "",
    p_ua: "playwright",
  });
  await llamar("contrafirmar_documento_mentor", { p_documento: documento, p_profile: quien.value.profile_id, p_ip: "", p_ua: "playwright" });
}

/**
 * Una compañía preseleccionada con el comité de selección en «entra», su
 * fundadora con cuenta y el hito societario con fecha: a falta de la hoja de
 * ruta y el Anexo, que es lo que prueban quienes la usan. `limpiar` la deja
 * sin rastro; lo que se cree por el camino se va con ella.
 */
export async function preseleccionadaQueEntra(prefijo: string) {
  const sello = Date.now();
  const nombre = `${prefijo} ${sello}`;
  const persona = `Fundadora ${prefijo} ${sello}`;
  const correo = `e2e.${prefijo.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}.${sello}@ejemplo.test`;
  const candidatura = await insertar<{ id: string }>("candidaturas", {
    cohort_id: "00000000-0000-0000-0003-000000000001",
    nombre,
    contacto_nombre: persona,
    contacto_email: correo,
    estado: "preseleccionada",
    estado_verificado: "idea",
    situacion_societaria: "sin_constituir",
  });
  let compania: string | null = null;
  const limpiar = async () => {
    await borrar("candidaturas", { id: candidatura.id });
    if (compania) await borrar("companies", { id: compania });
    await borrarCuenta(correo);
  };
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
    await actualizar(
      "profiles",
      { id: `eq.${cuenta}` },
      { role: "fundadora", full_name: persona, contrasena_cambiada_at: new Date().toISOString() },
    );
    await actualizar("candidaturas", { id: `eq.${candidatura.id}` }, { profile_id: cuenta });
    await insertar("company_members", { company_id: compania, profile_id: cuenta, member_role: "fundadora" });
    await actualizar("milestones", { company_id: `eq.${compania}`, origin: "eq.societario" }, { due_date: "2027-03-01" });
    return { compania, slug: nacida.slug, nombre, persona, correo, cuenta, admin: admin.id, limpiar };
  } catch (e) {
    await limpiar();
    throw e;
  }
}

export const ACUERDO_DE_PRUEBA = `# Acuerdo de incorporación de prueba

TEXTO DE PRUEBA. NO ES UN ACUERDO.

En {{lugar}}, en la fecha de la última de las firmas del registro.

### REUNIDOS

De una parte, Inception Woman Lab. Y de otra, {{startup}}, {{sociedad}}, con CIF {{cif}}. Firman: {{firmantes}}.

### CLÁUSULAS

**1. Objeto.** Texto de prueba de la primera cláusula, sin ningún valor.

**2. Anexo.** Las horas, la financiación, el equity y los hitos están en el Anexo.
`;

/**
 * Con una plantilla del Acuerdo puesta. Una plantilla no se borra, ni con la
 * clave de servicio: se quita por debajo de los disparadores, y así se ve.
 */
export async function conPlantillaDeAcuerdo<T>(hacer: () => Promise<T>): Promise<T> {
  const { id } = await insertar<{ id: string }>("acuerdo_plantillas", { version: 0, texto: ACUERDO_DE_PRUEBA, hash: "" });
  try {
    return await hacer();
  } finally {
    const { default: postgres } = await import("postgres");
    const sql = postgres(process.env.SUPABASE_DB_URL || "postgresql://postgres:postgres@127.0.0.1:54322/postgres", { max: 1, onnotice: () => {} });
    try {
      await sql.begin(async (tx) => {
        await tx`set local session_replication_role = replica`;
        await tx`delete from acuerdo_plantillas where id = ${id}`;
      });
    } finally {
      await sql.end();
    }
  }
}

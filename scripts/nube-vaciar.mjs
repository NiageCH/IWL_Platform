#!/usr/bin/env node
/**
 * Vaciar la nube de candidaturas y compañías.
 *
 *   npm run nube:vaciar                                   qué borraría, sin borrar
 *   npm run nube:vaciar -- --sin-muestras                 lo mismo, sin conservar nada de demostración
 *   npm run nube:vaciar -- [--sin-muestras] --confirmar   lo borra
 *   npm run nube:vaciar -- --local [...]                  lo mismo contra la base local
 *
 * Para empezar el recorrido desde cero (REVISION, 21 dic):
 *
 * · **Borra las candidaturas y las compañías**, con todo lo que cuelga de
 *   ellas: NDA aceptados y sus PDF, filtro y recomendación, actas de comité,
 *   listas de entrada, hojas de ruta, hitos y evidencias, sesiones, actas y
 *   horas, aportación, avisos, correos, cierres e histórico, y sus ficheros.
 *   Las tablas están en `vaciar-tablas.mjs`, que una prueba compara con la
 *   base.
 * · **Sin `--sin-muestras` se queda lo de demostración** (`is_demo`): la
 *   compañía de las cuentas de revisión y las candidaturas de muestra que ya
 *   haya. No crea muestras nuevas: las de `muestras.mjs` son del flujo de
 *   antes del 22 nov —sin NDA aceptado ni filtro— y crearlas así dejaría
 *   candidaturas que ninguna pantalla sabe enseñar.
 * · **Con `--sin-muestras` no se queda nada**, demostración incluida.
 * · **No toca** la configuración —cohortes, hoja de ruta del programa,
 *   plantillas, tarifas, ajustes— ni las cuentas. Las de candidatas y
 *   fundadoras que se quedarían sin nada salen en una lista aparte, para
 *   decidir con ella; se borran con `cuentas:nube -- --limpiar`.
 * · **No toca Drive.** Dice qué quedaría allí si la copia estuviera activa.
 * · Antes de borrar escribe la **constancia** en `docs/constancia/`, que no
 *   se versiona, y al terminar deja una fila en el registro de actividad.
 *
 * Dos seguros:
 *
 * · **Contra la base local se niega salvo con `--local`.** En local esto
 *   se lleva la semilla entera de la que dependen las pruebas: después,
 *   `npm run db:reset`.
 * · **Contra la nube se niega mientras `rodrigo@niage.es` no funcione**:
 *   que exista, sea dirección, haya entrado y haya cambiado su contraseña
 *   temporal. Vaciar la plataforma sin nadie que pueda entrar a cargarla
 *   otra vez no tiene arreglo desde la propia plataforma.
 *
 * El orden al borrar no es arbitrario. Primero las candidaturas: una
 * firmada no deja borrar su compañía —la base exige que una firmada tenga
 * compañía, y borrarla le pondría el enlace a nulo—. Después las compañías.
 * Después las filas del registro que hablan de ellas sin clave ajena. Los
 * ficheros, al final: si la base se negara a algo, siguen donde estaban.
 *
 * Los guardianes de la base —una sesión no se borra, un acta firmada no se
 * borra, la historia de un hito no se toca— se apartan solos cuando lo que
 * se va es la compañía o la candidatura entera: lo dicen ellos mismos
 * («se va con su compañía»). El script no los desactiva.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { PRINCIPAL, correosQueSeQuedan } from "./cuentas-lista.mjs";
import {
  BUCKETS_CANDIDATURA,
  BUCKETS_COMPANIA,
  DE_LA_CANDIDATURA,
  DE_LA_COMPANIA,
  DE_SEGUNDO_NIVEL,
} from "./vaciar-tablas.mjs";

const argumentos = new Set(process.argv.slice(2));
const confirmar = argumentos.has("--confirmar");
const local = argumentos.has("--local");
const sinMuestras = argumentos.has("--sin-muestras");

for (const a of argumentos) {
  if (!["--confirmar", "--local", "--sin-muestras"].includes(a)) {
    console.error(`No conozco «${a}». Valen --sin-muestras, --confirmar y --local.`);
    process.exit(1);
  }
}

/*
 * Solo para probar contra la base local sin llevarse la semilla: limita lo
 * que se borra a compañías y candidaturas cuyo nombre empiece así. Solo
 * puede reducir lo que se borra, nunca ampliarlo.
 */
const SOLO = process.env.VACIAR_SOLO ?? "";

const esLocal = (url) => /\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(url);

function conexion() {
  if (local) {
    let salida;
    try {
      salida = execFileSync("npx", ["supabase", "status", "-o", "env"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      });
    } catch {
      console.error("Supabase local no responde. Ejecuta `npm run db:start`.");
      process.exit(1);
    }
    const leer = (k) => salida.match(new RegExp(`^${k}="?([^"\\n]+)"?$`, "m"))?.[1] ?? "";
    return { url: leer("API_URL"), clave: leer("SERVICE_ROLE_KEY"), drive: "" };
  }

  let texto;
  try {
    texto = readFileSync(".env.produccion", "utf8");
  } catch {
    console.error("No encuentro .env.produccion. Es el fichero con la URL y las claves de la nube.");
    process.exit(1);
  }
  const leer = (k) => texto.match(new RegExp(`^${k}=\\s*"?([^"\\n]+?)"?\\s*$`, "m"))?.[1] ?? "";
  return {
    url: leer("NEXT_PUBLIC_SUPABASE_URL"),
    clave: leer("SUPABASE_SERVICE_ROLE_KEY"),
    drive: leer("DRIVE_UNIDAD_ID"),
  };
}

const { url: URL_, clave: CLAVE, drive: DRIVE } = conexion();

if (!URL_ || !CLAVE) {
  console.error("Faltan la URL o la clave de servicio.");
  process.exit(1);
}
if (esLocal(URL_) && !local) {
  console.error(`${URL_} es la base local. Contra ella solo con --local: se lleva la semilla de las pruebas.`);
  process.exit(1);
}

const cab = {
  apikey: CLAVE,
  Authorization: `Bearer ${CLAVE}`,
  "Content-Type": "application/json",
};

async function leer(ruta) {
  const r = await fetch(`${URL_}/rest/v1/${ruta}`, { headers: cab });
  if (!r.ok) throw new Error(`${ruta.split("?")[0]}: ${r.status} ${(await r.text()).slice(0, 160)}`);
  return r.json();
}

/** Cuántas filas cumplen un filtro. `null` si la tabla o la columna no existen */
async function contar(tabla, filtro) {
  const r = await fetch(`${URL_}/rest/v1/${tabla}?select=*&${filtro}`, {
    method: "HEAD",
    headers: { ...cab, Prefer: "count=exact" },
  });
  if (!r.ok) return null;
  return Number(r.headers.get("content-range")?.split("/")[1] ?? 0);
}

/** Lo mismo con muchos ids, en lotes para no pasarse de largo en la dirección */
async function contarEn(tabla, columna, ids, extra = "") {
  let total = 0;
  for (let i = 0; i < ids.length; i += 40) {
    const n = await contar(tabla, `${columna}=in.(${ids.slice(i, i + 40).join(",")})${extra}`);
    if (n === null) return null;
    total += n;
  }
  return total;
}

/** Todos los ficheros bajo una carpeta, bajando por las subcarpetas */
async function ficheros(bucket, carpeta) {
  const r = await fetch(`${URL_}/storage/v1/object/list/${bucket}`, {
    method: "POST",
    headers: cab,
    body: JSON.stringify({ prefix: carpeta, limit: 1000, offset: 0 }),
  });
  if (!r.ok) return [];
  const salida = [];
  for (const e of await r.json()) {
    const ruta = carpeta ? `${carpeta}/${e.name}` : e.name;
    // Una carpeta no tiene id: es un prefijo, no un objeto
    if (e.id === null) salida.push(...(await ficheros(bucket, ruta)));
    else salida.push(ruta);
  }
  return salida;
}

/** Las carpetas de primer nivel de un bucket: una por dueña */
async function carpetas(bucket) {
  const r = await fetch(`${URL_}/storage/v1/object/list/${bucket}`, {
    method: "POST",
    headers: cab,
    body: JSON.stringify({ prefix: "", limit: 10000, offset: 0 }),
  });
  if (!r.ok) return [];
  return (await r.json()).filter((e) => e.id === null).map((e) => e.name);
}

async function quitarFicheros(bucket, rutas) {
  const sobran = [];
  for (let i = 0; i < rutas.length; i += 100) {
    const lote = rutas.slice(i, i + 100);
    const r = await fetch(`${URL_}/storage/v1/object/${bucket}`, {
      method: "DELETE",
      headers: cab,
      body: JSON.stringify({ prefixes: lote }),
    });
    if (!r.ok) sobran.push(...lote);
  }
  return sobran;
}

const ES_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const dia = (f) => (f ? String(f).slice(0, 16).replace("T", " ") : "—");
const ids = (filas) => filas.map((f) => f.id);

console.log(`Instancia: ${URL_}${local ? "  (LOCAL)" : ""}`);
console.log(sinMuestras ? "Sin muestras: no se queda nada de demostración.\n" : "Se queda lo de demostración (is_demo).\n");

// --- El seguro de la nube -----------------------------------------------------

const { users: usuarios = [] } = await fetch(`${URL_}/auth/v1/admin/users?per_page=1000`, { headers: cab })
  .then((r) => r.json());

if (!local) {
  const principal = usuarios.find((u) => u.email === PRINCIPAL);
  const papel = principal
    ? (await leer(`profiles?select=role&id=eq.${principal.id}`))[0]?.role
    : null;
  const motivos = [];
  if (!principal) motivos.push("no existe.");
  else {
    if (papel !== "admin_iwl") motivos.push(`tiene el papel «${papel ?? "ninguno"}», no el de dirección.`);
    if (!principal.last_sign_in_at) motivos.push("no ha entrado nunca.");
    if (principal.app_metadata?.debe_cambiar_password === true) {
      motivos.push("todavía tiene la contraseña temporal.");
    }
  }
  if (motivos.length) {
    console.error(`No vacío nada: ${PRINCIPAL} ${motivos.join(" Y ")}`);
    console.error("Sin una cuenta de dirección que funcione, no habría quién cargara la plataforma otra vez.");
    process.exit(1);
  }
}

// --- Qué se va y qué se queda ---------------------------------------------------

const empiezaPor = (nombre) => !SOLO || (nombre ?? "").startsWith(SOLO);
const seVa = (fila, nombre) => empiezaPor(nombre) && (sinMuestras || !fila.is_demo);

const todasCandidaturas = await leer("candidaturas?select=*,companies(slug,name)&order=created_at");
const todasCompanias = await leer("companies?select=*&order=created_at");

const candidaturasFuera = todasCandidaturas.filter((c) => seVa(c, c.nombre));
const companiasFuera = todasCompanias.filter((c) => seVa(c, c.name));
const companiasQuedan = todasCompanias.filter((c) => !companiasFuera.includes(c));
const candidaturasQuedan = todasCandidaturas.filter((c) => !candidaturasFuera.includes(c));

/*
 * Una candidatura que se queda no puede apuntar a una compañía que se va:
 * es firmada, y la base exige que una firmada tenga compañía.
 */
const huerfanas = candidaturasQuedan.filter((c) => c.company_id && companiasFuera.some((x) => x.id === c.company_id));
if (huerfanas.length) {
  console.error(
    `No vacío nada: ${huerfanas.map((c) => `«${c.nombre}»`).join(", ")} se queda pero su compañía se iría. ` +
      "Pasa --sin-muestras o marca las dos igual.",
  );
  process.exit(1);
}

// --- Cuánto hay, tabla por tabla -------------------------------------------------

console.log(`Recojo lo que hay: ${companiasFuera.length} compañías y ${candidaturasFuera.length} candidaturas…`);

const idsCompania = ids(companiasFuera);
const idsCandidatura = ids(candidaturasFuera);

const totales = { companies: idsCompania.length, candidaturas: idsCandidatura.length };
// Una tabla puede colgar de las dos (avisos, correos): se cuenta cada fila una vez
const sumar = (tabla, n) => {
  if (n) totales[tabla] = (totales[tabla] ?? 0) + n;
};

for (const t of DE_LA_COMPANIA) {
  sumar(t, idsCompania.length ? await contarEn(t, "company_id", idsCompania) : 0);
}
for (const t of DE_LA_CANDIDATURA) {
  const ya = DE_LA_COMPANIA.includes(t) && idsCompania.length
    ? `&or=(company_id.is.null,company_id.not.in.(${idsCompania.join(",")}))`
    : "";
  sumar(t, idsCandidatura.length ? await contarEn(t, "candidatura_id", idsCandidatura, ya) : 0);
}
for (const s of DE_SEGUNDO_NIVEL) {
  const madres = idsCandidatura.length
    ? (await leer(`${s.madre}?select=id&candidatura_id=in.(${idsCandidatura.join(",")})`)).map((m) => m.id)
    : [];
  sumar(s.tabla, madres.length ? await contarEn(s.tabla, s.columna, madres) : 0);
}

/*
 * El registro de actividad habla de candidaturas y compañías también sin
 * clave ajena: `entity_id` con `company_id` vacío. Eso no cae en cascada.
 */
const registroSuelto = async (entidad, lista) =>
  lista.length ? await contarEn("activity_log", "entity_id", lista, `&entity=eq.${entidad}&company_id=is.null`) : 0;
const sueltasCandidatura = await registroSuelto("candidaturas", idsCandidatura);
const sueltasCompania = await registroSuelto("companies", idsCompania);
sumar("activity_log (sin clave ajena)", sueltasCandidatura + sueltasCompania);

// --- Los ficheros ----------------------------------------------------------------

/*
 * Por carpeta de primer nivel, que es el id de su dueña. Con todo fuera, se
 * va también lo que haya en carpetas de dueñas que ya no existen: restos de
 * borrados anteriores que no llegaron a los ficheros.
 */
const vivas = new Set([...ids(companiasQuedan), ...ids(candidaturasQuedan)]);
const idsFuera = new Set([...idsCompania, ...idsCandidatura]);
const ficherosFuera = {};
const restos = {};
for (const bucket of [...BUCKETS_COMPANIA, ...BUCKETS_CANDIDATURA]) {
  for (const carpeta of await carpetas(bucket)) {
    if (vivas.has(carpeta)) continue;
    const deUnaQueSeVa = idsFuera.has(carpeta);
    /*
     * Con SOLO, solo lo de las que se van. Sin SOLO, también los restos,
     * pero solo carpetas con forma de id: una con otro nombre no se sabe de
     * quién es, y no se borra a ciegas.
     */
    if (!deUnaQueSeVa && (SOLO || !ES_ID.test(carpeta))) continue;
    const rutas = await ficheros(bucket, carpeta);
    (ficherosFuera[bucket] ??= []).push(...rutas);
    if (!deUnaQueSeVa) restos[bucket] = (restos[bucket] ?? 0) + rutas.length;
  }
}
const nFicheros = Object.values(ficherosFuera).reduce((n, l) => n + l.length, 0);

// --- Las cuentas que se quedarían sin nada -----------------------------------------

/*
 * Candidatas, fundadoras y lectores que, después del borrado, no tendrían
 * ni candidatura ni compañía. No se borran aquí: una cuenta vieja con el
 * mismo correo puede estorbar si Rodrigo vuelve a presentarse, y eso se
 * decide con la lista. Se borran con `cuentas:nube -- --limpiar`, que
 * conserva el equipo y las de revisión.
 */
const perfiles = await leer("profiles?select=id,role,full_name,last_name&role=in.(candidata,fundadora,lector_externo)");
const miembros = await leer("company_members?select=profile_id,company_id");
const seQuedanEnLaLista = new Set(correosQueSeQuedan());
const cuentasSueltas = perfiles
  .filter((p) => {
    const conCompania = miembros.some((m) => m.profile_id === p.id && !idsFuera.has(m.company_id));
    const conCandidatura = candidaturasQuedan.some((c) => c.profile_id === p.id);
    return !conCompania && !conCandidatura;
  })
  .map((p) => {
    const u = usuarios.find((x) => x.id === p.id);
    const correo = u?.email ?? "(sin cuenta en auth)";
    const tenia = [
      ...candidaturasFuera.filter((c) => c.profile_id === p.id).map((c) => `candidatura «${c.nombre}»`),
      ...miembros
        .filter((m) => m.profile_id === p.id && idsFuera.has(m.company_id))
        .map((m) => `compañía «${companiasFuera.find((c) => c.id === m.company_id)?.name ?? m.company_id}»`),
    ];
    return {
      correo,
      nombre: [p.full_name, p.last_name].filter(Boolean).join(" "),
      papel: p.role,
      alta: u?.created_at ?? null,
      ultimaEntrada: u?.last_sign_in_at ?? null,
      tenia: tenia.length ? tenia.join(", ") : "nada, ya estaba suelta",
      limpiar: seQuedanEnLaLista.has(correo) ? "la conserva (cuenta de revisión)" : "la borraría",
    };
  })
  .sort((a, b) => a.correo.localeCompare(b.correo));

// --- Drive ----------------------------------------------------------------------

const drive = DRIVE
  ? `La copia en Drive está configurada (unidad ${DRIVE}). Allí quedarían los ${nFicheros} ficheros copiados de lo que se borra: este script no borra nada de Drive.`
  : "La copia en Drive no está activa (no hay DRIVE_UNIDAD_ID): en Drive no queda nada de esto.";

// --- La constancia ---------------------------------------------------------------

const sello = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
const base = `docs/constancia/nube-vaciar-${sello}${confirmar ? "-borrado" : "-simulacion"}`;
mkdirSync("docs/constancia", { recursive: true });

const orden = Object.entries(totales).sort(([a], [b]) =>
  a === "candidaturas" || a === "companies" ? -1 : b === "candidaturas" || b === "companies" ? 1 : a.localeCompare(b));
const comando = `npm run nube:vaciar${local || sinMuestras || confirmar ? " --" : ""}${local ? " --local" : ""}${sinMuestras ? " --sin-muestras" : ""}${confirmar ? " --confirmar" : ""}`;

const md = [
  `# Nube vaciada${confirmar ? "" : " (simulación)"} · ${sello}`,
  "",
  `Instancia: ${URL_}`,
  `Por: \`${comando}\``,
  `Horas en UTC. Las filas enteras, en \`${base.split("/").pop()}.json\`.`,
  "",
  sinMuestras
    ? "Sin muestras: se va también lo de demostración."
    : `Se queda lo de demostración: ${companiasQuedan.map((c) => `**${c.name}**`).join(", ") || "ninguna compañía"}; ${candidaturasQuedan.length} candidaturas.`,
  "",
  "## Totales por tabla",
  "",
  "| Tabla | Filas |",
  "|---|---|",
  ...orden.map(([t, n]) => `| ${t} | ${n} |`),
  "",
  `Ficheros: ${nFicheros}${Object.keys(ficherosFuera).length ? ` (${Object.entries(ficherosFuera).map(([b, l]) => `${b} ${l.length}`).join(", ")})` : ""}.` +
    (Object.keys(restos).length
      ? ` De ellos, restos de dueñas que ya no existen: ${Object.entries(restos).map(([b, n]) => `${b} ${n}`).join(", ")}.`
      : ""),
  "",
  drive,
  "",
  `## Compañías (${companiasFuera.length})`,
  "",
  "| Compañía | Demo | Alta | Cierre | Archivada |",
  "|---|---|---|---|---|",
  ...companiasFuera.map((c) =>
    `| ${c.name} (\`${c.slug}\`) | ${c.is_demo ? "sí" : "no"} | ${dia(c.created_at)} | ${c.cierre ?? "—"} | ${c.archived_at ? dia(c.archived_at) : "no"} |`),
  "",
  `## Candidaturas (${candidaturasFuera.length})`,
  "",
  "| Candidatura | Demo | Estado | Contacto | Alta | Compañía |",
  "|---|---|---|---|---|---|",
  ...candidaturasFuera.map((c) =>
    `| ${c.nombre} | ${c.is_demo ? "sí" : "no"} | ${c.estado} | ${c.contacto_email} | ${dia(c.created_at)} | ${c.companies?.slug ?? "—"} |`),
  "",
  `## Cuentas que se quedarían sin candidatura ni compañía (${cuentasSueltas.length})`,
  "",
  "No se borran aquí. `npm run cuentas:nube -- --limpiar` dice qué borraría; con `--confirmar`, lo borra.",
  "",
  "| Correo | Nombre | Papel | Alta | Última entrada | Tenía | `--limpiar` |",
  "|---|---|---|---|---|---|---|",
  ...cuentasSueltas.map((c) =>
    `| ${c.correo} | ${c.nombre || "—"} | ${c.papel} | ${dia(c.alta)} | ${dia(c.ultimaEntrada)} | ${c.tenia} | ${c.limpiar} |`),
  "",
];
writeFileSync(`${base}.md`, md.join("\n"));
writeFileSync(
  `${base}.json`,
  JSON.stringify(
    { instancia: URL_, confirmar, sinMuestras, totales, ficheros: ficherosFuera, companias: companiasFuera, candidaturas: candidaturasFuera, cuentas: cuentasSueltas },
    null,
    2,
  ),
);

console.log("");
console.log(`${confirmar ? "Borro" : "Borraría"}, por tabla:`);
for (const [t, n] of orden) console.log(`  ${t.padEnd(34)} ${n}`);
console.log(`  ${"ficheros".padEnd(34)} ${nFicheros}`);
if (!sinMuestras) {
  console.log(`\nSe queda lo de demostración: ${companiasQuedan.length} compañías y ${candidaturasQuedan.length} candidaturas.`);
}
console.log(`\nCuentas que se quedarían sin candidatura ni compañía: ${cuentasSueltas.length}`);
for (const c of cuentasSueltas) console.log(`  ${c.correo} · ${c.papel} · --limpiar ${c.limpiar}`);
console.log(`\n${drive}`);
console.log(`\nConstancia en ${base}.md`);

if (!confirmar) {
  console.log(`\nSimulación: no he borrado nada. Para borrar, lo mismo con --confirmar.`);
  process.exit(0);
}

// --- Borrar ---------------------------------------------------------------------

const enLotes = async (tabla, lista, columna = "id", extra = "") => {
  for (let i = 0; i < lista.length; i += 40) {
    const lote = lista.slice(i, i + 40);
    const r = await fetch(`${URL_}/rest/v1/${tabla}?${columna}=in.(${lote.join(",")})${extra}`, {
      method: "DELETE",
      headers: cab,
    });
    if (!r.ok) {
      console.error(`\nNo he podido borrar en ${tabla}: ${r.status} ${(await r.text()).slice(0, 300)}`);
      console.error("Paro aquí. Lo ya borrado queda en la constancia; los ficheros no se han tocado.");
      process.exit(1);
    }
  }
};

console.log("");
await enLotes("candidaturas", idsCandidatura);
console.log(`· ${idsCandidatura.length} candidaturas borradas, con lo suyo`);

await enLotes("companies", idsCompania);
console.log(`· ${idsCompania.length} compañías borradas, con lo suyo`);

await enLotes("activity_log", idsCandidatura, "entity_id", "&entity=eq.candidaturas&company_id=is.null");
await enLotes("activity_log", idsCompania, "entity_id", "&entity=eq.companies&company_id=is.null");
console.log(`· ${sueltasCandidatura + sueltasCompania} filas del registro que hablaban de ellas`);

const sobras = {};
for (const [bucket, rutas] of Object.entries(ficherosFuera)) {
  const quedan = await quitarFicheros(bucket, rutas);
  if (quedan.length) sobras[bucket] = quedan;
}
const nSobras = Object.values(sobras).reduce((n, l) => n + l.length, 0);
console.log(`· ${nFicheros - nSobras} ficheros quitados${nSobras ? `; sin quitar, ${nSobras}: ${JSON.stringify(sobras).slice(0, 300)}` : ""}`);

await fetch(`${URL_}/rest/v1/activity_log`, {
  method: "POST",
  headers: cab,
  body: JSON.stringify({
    entity: "nube",
    action: "vaciar",
    detail: {
      sin_muestras: sinMuestras,
      totales,
      ficheros: nFicheros,
      ficheros_sin_quitar: nSobras,
      cuentas_sueltas: cuentasSueltas.length,
      por: comando,
      constancia: `${base}.md`,
    },
  }),
});

console.log("\nHecho. La plataforma está lista para empezar desde cero.");

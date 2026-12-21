/**
 * Los scripts que encadena `db:reset` —instantáneas, altas locales y
 * cuentas de revisión— no tocan la nube nunca, tenga quien los ejecute
 * las claves que tenga exportadas (REVISION, 22 dic). Los tres aceptan
 * `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` de la terminal, y con las de
 * la nube puestas un `db:reset` habría escrito allí.
 *
 * A la nube solo se llega con `-- --nube` escrito a mano, y solo
 * `cuentas:revision` lo tiene.
 *
 * Se mira el nombre del servidor, no un trozo de la dirección: con una
 * expresión, `localhost.ejemplo.com` habría pasado por local.
 */

export function esLocal(url) {
  try {
    const { hostname } = new URL(url);
    return hostname === "127.0.0.1" || hostname === "localhost" || hostname === "[::1]";
  } catch {
    return false;
  }
}

/** Para sin crear nada si la dirección no es local */
export function exigirLocal(url, quien) {
  if (esLocal(url)) return;
  console.error(
    `${quien}: ${url || "(sin dirección)"} no es la base local, y esto solo escribe en local. No he tocado nada.\n` +
      "Si tienes exportadas SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY de la nube, quítalas: `unset SUPABASE_URL SUPABASE_SERVICE_ROLE_KEY`." +
      (quien === "cuentas:revision" ? "\nPara crearlas en la nube, a propósito: `npm run cuentas:revision -- --nube`." : ""),
  );
  process.exit(1);
}

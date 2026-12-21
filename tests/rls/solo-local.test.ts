import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { esLocal } from "../../scripts/solo-local.mjs";

/**
 * `db:reset` no toca la nube nunca, tenga quien lo ejecute las claves que
 * tenga exportadas (REVISION, 22 dic). Los tres scripts que encadena paran
 * con una dirección que no sea local.
 *
 * La dirección es `.invalid`, que no resuelve: si alguno se saltara el
 * seguro, fallaría al conectar con otro mensaje, no con el del seguro, y
 * la prueba lo vería.
 */

const NUBE = "https://ejemplo-nube.invalid";
const RAIZ = resolve(__dirname, "../..");

function ejecutar(args: string[], cwd = RAIZ) {
  return spawnSync(args[0], args.slice(1), {
    cwd,
    encoding: "utf8",
    timeout: 60_000,
    env: { ...process.env, SUPABASE_URL: NUBE, SUPABASE_SERVICE_ROLE_KEY: "clave-falsa" },
  });
}

function paraSinTocar(r: ReturnType<typeof ejecutar>, quien: string) {
  expect(r.status, r.stderr).toBe(1);
  expect(r.stderr).toContain(`${quien}: ${NUBE} no es la base local`);
  expect(r.stderr).toContain("No he tocado nada");
}

describe("db:reset solo escribe en local", () => {
  it("cuentas:revision con la URL de la nube y sin --nube falla sin tocar nada", () => {
    paraSinTocar(ejecutar(["node", "scripts/cuentas-revision.mjs"]), "cuentas:revision");
    // Y borrar tampoco: `--borrar` sin `--nube` también es local
    paraSinTocar(ejecutar(["node", "scripts/cuentas-revision.mjs", "--borrar"]), "cuentas:revision");
  });

  it("snapshots con la URL de la nube falla sin tocar nada", () => {
    paraSinTocar(ejecutar(["npx", "tsx", "scripts/snapshots.mts"]), "snapshots");
  });

  it("altas:locales con la URL de la nube falla sin tocar nada", () => {
    // Sin `.altas-locales.json` no hace nada; con uno de prueba, en otra carpeta
    const dir = mkdtempSync(join(tmpdir(), "altas-"));
    try {
      writeFileSync(join(dir, ".altas-locales.json"), JSON.stringify([{ correo: "nadie@ejemplo.invalid", rol: "equipo_iwl" }]));
      paraSinTocar(ejecutar(["node", join(RAIZ, "scripts/altas-locales.mjs")], dir), "altas:locales");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("local es el nombre del servidor, no un trozo de la dirección", () => {
    expect(esLocal("http://127.0.0.1:54321")).toBe(true);
    expect(esLocal("http://localhost:54321")).toBe(true);
    expect(esLocal("https://ffvcrnqcsvsqvnswzlbj.supabase.co")).toBe(false);
    expect(esLocal("https://localhost.ejemplo.com")).toBe(false);
    expect(esLocal("https://ejemplo.com/?127.0.0.1")).toBe(false);
    expect(esLocal("")).toBe(false);
  });
});

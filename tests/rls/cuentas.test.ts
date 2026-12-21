import { afterAll, describe, expect, it } from "vitest";
import postgres from "postgres";
import { IMPIDEN, SE_BORRAN, SIN_AUTOR } from "../../scripts/cuentas-huellas.mjs";

/**
 * `cuentas:nube -- --borrar-revision` dice, antes de borrar, qué deja cada
 * cuenta y si algo lo impide. Lo cuenta con las listas de
 * `cuentas-huellas.mjs`; esta prueba las compara con las claves ajenas de
 * la base, para que una tabla nueva que apunte a una cuenta no se escape
 * del recuento (REVISION, 22 dic).
 */

const sql = postgres(process.env.SUPABASE_DB_URL || "postgresql://postgres:postgres@127.0.0.1:54322/postgres", {
  max: 1,
  onnotice: () => {},
});

afterAll(async () => {
  await sql.end();
});

const clave = ([t, c]: string[]) => `${t}.${c}`;

describe("lo que apunta a una cuenta", () => {
  it("las listas son exactamente las claves ajenas hacia profiles, cada una con su regla", async () => {
    const filas = await sql<{ tabla: string; columna: string; regla: string }[]>`
      select c.conrelid::regclass::text tabla, a.attname columna, c.confdeltype::text regla
      from pg_constraint c
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
      where c.contype = 'f' and c.confrelid = 'public.profiles'::regclass`;
    const de = (reglas: string[]) => filas.filter((f) => reglas.includes(f.regla)).map((f) => `${f.tabla}.${f.columna}`).sort();
    expect(de(["c"])).toEqual(SE_BORRAN.map(clave).sort());
    expect(de(["a", "r"])).toEqual(IMPIDEN.map(clave).sort());
    expect(de(["n"])).toEqual(SIN_AUTOR.map(clave).sort());
  });
});

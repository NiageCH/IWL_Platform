import { afterAll, describe, expect, it } from "vitest";
import postgres from "postgres";
import {
  DE_LA_CANDIDATURA,
  DE_LA_COMPANIA,
  DE_SEGUNDO_NIVEL,
} from "../../scripts/vaciar-tablas.mjs";

/**
 * `nube:vaciar` cuenta lo que se va con listas de tablas. El script del
 * 5 nov se quedó con las de entonces —fases, recorridos— y nadie lo vio
 * hasta que hubo que usarlo (REVISION, 21 dic). Esta prueba lee las claves
 * ajenas de la base y falla si cuelga una tabla que las listas no conocen,
 * o si las listas nombran una que ya no cuelga.
 */

const sql = postgres(process.env.SUPABASE_DB_URL || "postgresql://postgres:postgres@127.0.0.1:54322/postgres", {
  max: 1,
  onnotice: () => {},
});

afterAll(async () => {
  await sql.end();
});

/** Las tablas con una clave ajena hacia `madre` por `columna`, y cómo se borran */
async function hijas(madre: string) {
  return sql<{ tabla: string; columna: string; regla: string }[]>`
    select c.conrelid::regclass::text tabla,
           (select string_agg(a.attname, ',') from unnest(c.conkey) k
              join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k) columna,
           c.confdeltype::text regla
    from pg_constraint c
    where c.contype = 'f' and c.confrelid = ${madre}::regclass`;
}

describe("las tablas que vacía nube:vaciar", () => {
  it("son todas las que cuelgan de una compañía por company_id, y caen en cascada", async () => {
    // candidaturas cuelga también, pero se pone a nulo: es la última prueba, y la razón del orden
    const filas = (await hijas("public.companies")).filter((f) => f.columna === "company_id" && f.tabla !== "candidaturas");
    expect([...filas.map((f) => f.tabla)].sort()).toEqual([...DE_LA_COMPANIA].sort());
    for (const f of filas) expect(f.regla, f.tabla).toBe("c");
  });

  it("son todas las que cuelgan de una candidatura, y caen en cascada", async () => {
    const filas = (await hijas("public.candidaturas")).filter((f) => f.columna === "candidatura_id");
    expect([...filas.map((f) => f.tabla)].sort()).toEqual([...DE_LA_CANDIDATURA].sort());
    for (const f of filas) expect(f.regla, f.tabla).toBe("c");
  });

  it("lo de segundo nivel sin id propio también cae en cascada desde su madre", async () => {
    for (const s of DE_SEGUNDO_NIVEL) {
      const filas = await hijas(`public.${s.madre}`);
      const f = filas.find((x) => x.tabla === s.tabla && x.columna === s.columna);
      expect(f?.regla, s.tabla).toBe("c");
    }
  });

  it("de las tablas de una candidatura, solo las de segundo nivel no llevan su id", async () => {
    // Lo que cuelga en cascada de las hijas de una candidatura y no lleva candidatura_id ni company_id
    const sinId = await sql<{ tabla: string }[]>`
      select distinct c.conrelid::regclass::text tabla
      from pg_constraint c
      where c.contype = 'f' and c.confdeltype = 'c'
        and c.confrelid::regclass::text = any(${DE_LA_CANDIDATURA})
        and not exists (select 1 from pg_attribute a where a.attrelid = c.conrelid
                        and a.attname in ('candidatura_id', 'company_id') and not a.attisdropped)`;
    expect(sinId.map((f) => f.tabla).sort()).toEqual(DE_SEGUNDO_NIVEL.map((s) => s.tabla).sort());
  });

  it("una candidatura firmada no se queda sin compañía: por eso se borran antes", async () => {
    const [c] = await sql<{ regla: string }[]>`
      select c.confdeltype::text regla from pg_constraint c
      where c.conrelid = 'public.candidaturas'::regclass and c.confrelid = 'public.companies'::regclass`;
    // Al borrar la compañía, la candidatura se queda con company_id nulo, y una firmada no puede
    expect(c.regla).toBe("n");
  });
});

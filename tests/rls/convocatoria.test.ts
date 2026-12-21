import { afterAll, beforeAll, describe, expect, it } from "vitest";
import postgres from "postgres";
import { USUARIOS, clienteAnonimo, clienteServicio, entrarComo } from "./clientes";
import { hoyMadrid } from "@/lib/utils";

/**
 * La convocatoria, con una sola regla (REVISION, 21 dic).
 *
 * Luciana abrió la convocatoria con la fecha de cierre de la anterior: el
 * Embudo decía «abierta» y /presentarse, que también mira la fecha, decía
 * que no había ninguna. Ahora las dos preguntan a la misma función, y la
 * base no deja marcarla abierta con una fecha pasada.
 *
 * La convocatoria es configuración compartida: se deja como estaba.
 */

const COHORTE = "00000000-0000-0000-0003-000000000001";
const servicio = clienteServicio();
const sql = postgres(process.env.SUPABASE_DB_URL!, { max: 1 });
let antes: { convocatoria_abierta: boolean; convocatoria_cierra: string | null; convocatoria_texto: string | null } | null = null;

function diasDesdeHoy(n: number): string {
  const d = new Date(`${hoyMadrid()}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

beforeAll(async () => {
  const { data } = await servicio
    .from("cohorts")
    .select("convocatoria_abierta, convocatoria_cierra, convocatoria_texto")
    .eq("id", COHORTE)
    .single();
  antes = data;
});

afterAll(async () => {
  // Cerrada primero: el guardián no deja volver a una abierta con fecha pasada, y así no se cruza
  await servicio.from("cohorts").update({ convocatoria_abierta: false }).eq("id", COHORTE);
  if (antes) await servicio.from("cohorts").update(antes).eq("id", COHORTE);
  await sql.end();
});

describe("la convocatoria, con una sola regla", () => {
  it("la base no deja abrirla con una fecha de cierre pasada, ni con la clave de servicio", async () => {
    await servicio.from("cohorts").update({ convocatoria_abierta: false, convocatoria_cierra: diasDesdeHoy(-1) }).eq("id", COHORTE);
    const { error } = await servicio.from("cohorts").update({ convocatoria_abierta: true }).eq("id", COHORTE);
    expect(error?.message).toMatch(/La fecha de cierre ya ha pasado/);
  });

  it("una que cierra hoy en Madrid todavía admite", async () => {
    const { error } = await servicio
      .from("cohorts")
      .update({ convocatoria_abierta: true, convocatoria_cierra: hoyMadrid() })
      .eq("id", COHORTE);
    expect(error).toBeNull();

    const { data } = await clienteAnonimo().rpc("convocatoria_abierta");
    expect(data?.[0]?.cierra).toBe(hoyMadrid());
  });

  it("el Embudo y la página pública dicen lo mismo", async () => {
    const admin = await entrarComo(USUARIOS.admin);
    const { data: estados } = await admin.rpc("estado_convocatorias");
    const propia = (estados ?? []).find((c: { id: string }) => c.id === COHORTE);
    expect(propia).toMatchObject({ marcada: true, admite: true });

    /*
     * El caso de Luciana: marcada, con la fecha de la convocatoria anterior.
     * Por la API ya no se puede dejar así; pasa sola cuando llega la fecha,
     * y así se prepara: sin el disparador, como si hubieran pasado los días.
     */
    await sql.begin(async (tx) => {
      await tx`set local session_replication_role = replica`;
      await tx`update cohorts set convocatoria_abierta = true, convocatoria_cierra = ${diasDesdeHoy(-3)}::date where id = ${COHORTE}`;
    });
    const { data: publica } = await clienteAnonimo().rpc("convocatoria_abierta");
    expect(publica ?? []).toHaveLength(0);
    const { data: despues } = await admin.rpc("estado_convocatorias");
    expect((despues ?? []).find((c: { id: string }) => c.id === COHORTE)).toMatchObject({ marcada: true, admite: false });

    // Y se puede seguir editando la cohorte en lo demás sin que el guardián se queje
    const { error } = await servicio.from("cohorts").update({ convocatoria_texto: "Sigue editable" }).eq("id", COHORTE);
    expect(error).toBeNull();
  });

  it("quien se presenta no puede leer el estado de todas las cohortes", async () => {
    const { error } = await clienteAnonimo().rpc("estado_convocatorias");
    expect(error).not.toBeNull();
  });

  it("una fundadora no ve las cohortes por esa puerta", async () => {
    const fundadora = await entrarComo(USUARIOS.fundadoraVega);
    const { data } = await fundadora.rpc("estado_convocatorias");
    // `security invoker`: lo que le deje ver su RLS sobre `cohorts`, no más
    const { data: directo } = await fundadora.from("cohorts").select("id");
    expect((data ?? []).length).toBe((directo ?? []).length);
  });
});

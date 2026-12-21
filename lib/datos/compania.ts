import { clienteServidor } from "@/lib/supabase/servidor";
import { calcularScoreTecnico } from "@/lib/scoring/score-tecnico";
import { calcularScorePreparacion } from "@/lib/scoring/score-preparacion";
import {
  UMBRALES_INVERTIBLE,
  calcularSemaforo,
  estadoInvertible,
  evaluarInvertible,
} from "@/lib/scoring/invertible";
import { calcularDerivados } from "@/lib/scoring/kpi-derivados";
import { permisosDeCompania } from "./permisos";
import type {
  AreaDd,
  DimensionTecnica,
  EntradaInvertible,
  EstadoPuntoDd,
  HallazgoAbierto,
  HitoAnexo,
  NivelMadurez,
  Severidad,
} from "@/lib/scoring/tipos";

/**
 * Lectura de una compañía con todo lo que necesita su cabecera.
 *
 * Las consultas van con el cliente de sesión, así que Row Level Security
 * decide qué se devuelve: esta función no comprueba permisos por su cuenta
 * porque no tiene que hacerlo. Si la compañía no es visible, no hay filas.
 */

export type ResumenCompania = Awaited<ReturnType<typeof leerCompania>>;

export async function leerCompania(slug: string) {
  const supabase = await clienteServidor();

  const { data: compania } = await supabase
    .from("companies")
    .select(
      `id, name, slug, sector, one_liner, stage, tech_profile, entry_state,
       female_leadership_pct, founded_on, website, logo_path, is_demo,
       situacion_societaria, constitucion_prevista, forma_juridica, denominacion_social, cif,
       tramo, situacion_confirmada_at, archived_at, archive_reason, cierre,
       annexes ( status ),
       cohorts ( name )`,
    )
    .eq("slug", slug)
    .maybeSingle();

  if (!compania) return null;

  const [dimensiones, areas, hallazgos, kpis, hitos, permisos] = await Promise.all([
    leerDimensiones(supabase, compania.id),
    leerAreas(supabase, compania.id),
    leerHallazgosAbiertos(supabase, compania.id),
    leerKpisRecientes(supabase, compania.id),
    leerHitos(supabase, compania.id),
    permisosDeCompania(compania.id),
  ]);
  const tramoEnCurso = tramoEnCursoDe(hitos.tramos);

  const scoreTecnico = calcularScoreTecnico(dimensiones);

  const [pesoTecnico, umbrales] = await Promise.all([
    leerPesoTecnico(supabase),
    leerUmbrales(supabase),
  ]);
  const scorePreparacion = calcularScorePreparacion(
    areas,
    scoreTecnico,
    pesoTecnico,
  );

  const entrada: EntradaInvertible = {
    scoreTecnico,
    scorePreparacion,
    hallazgosAbiertos: hallazgos,
    hitos: hitos.hitos,
    runwayMeses: kpis.derivados.runway_meses,
    tramoEnCurso,
  };

  return {
    compania,
    permisos,
    scoreTecnico,
    scorePreparacion,
    hallazgos,
    kpis,
    semaforo: calcularSemaforo(entrada, umbrales),
    // Las señales de antes: lo que falta, con los hitos marcados como de invertible y lo demás recomendado
    invertible: evaluarInvertible(entrada, umbrales),
    // Invertible de verdad, con la regla del 23 nov: graduada, o cuántos hitos marcados lleva (REVISION, 24 nov)
    estadoInvertible: estadoInvertible({ graduada: compania.cierre === "graduada", hitos: hitos.hitos }),
  };
}

type Cliente = Awaited<ReturnType<typeof clienteServidor>>;

async function leerDimensiones(
  supabase: Cliente,
  companyId: string,
): Promise<DimensionTecnica[]> {
  const { data } = await supabase
    .from("tech_score_input")
    .select("dimension_code, dimension_name, dimension_order, weight, target_level, level")
    .eq("company_id", companyId)
    .order("dimension_order");

  return (data ?? []).map((d) => ({
    codigo: d.dimension_code!,
    nombre: d.dimension_name!,
    peso: Number(d.weight ?? 0),
    objetivo: (d.target_level ?? 0) as NivelMadurez,
    nivel: d.level === null ? null : (d.level as NivelMadurez),
  }));
}

async function leerAreas(
  supabase: Cliente,
  companyId: string,
): Promise<AreaDd[]> {
  const { data } = await supabase
    .from("dd_items")
    .select("id, status, is_required, expires_on, dd_areas ( code, name, weight, order_index )")
    .eq("company_id", companyId);

  const orden = new Map<string, number>();
  const porArea = new Map<string, AreaDd>();

  for (const punto of data ?? []) {
    const area = punto.dd_areas;
    if (!area) continue;

    if (!porArea.has(area.code)) {
      orden.set(area.code, area.order_index);
      porArea.set(area.code, {
        codigo: area.code,
        nombre: area.name,
        peso: Number(area.weight),
        puntos: [],
      });
    }

    porArea.get(area.code)!.puntos.push({
      codigo: punto.id,
      estado: punto.status as EstadoPuntoDd,
      obligatorio: punto.is_required,
      caducaEl: punto.expires_on ? new Date(punto.expires_on) : null,
    });
  }

  // En el orden en que IWL revisa las áreas, no en el que llegan las filas
  return [...porArea.values()].sort(
    (a, b) => (orden.get(a.codigo) ?? 0) - (orden.get(b.codigo) ?? 0),
  );
}

async function leerHallazgosAbiertos(
  supabase: Cliente,
  companyId: string,
): Promise<HallazgoAbierto[]> {
  const [tecnicos, generales] = await Promise.all([
    supabase
      .from("tech_findings")
      .select("id, severity, title")
      .eq("company_id", companyId)
      .in("status", ["abierto", "en_curso"]),
    supabase
      .from("findings")
      .select("id, severity, title")
      .eq("company_id", companyId)
      .in("status", ["abierto", "en_curso"]),
  ]);

  return [
    ...(tecnicos.data ?? []).map((f) => ({
      id: f.id,
      severidad: f.severity as Severidad,
      titulo: f.title,
      origen: "tecnico" as const,
    })),
    ...(generales.data ?? []).map((f) => ({
      id: f.id,
      severidad: f.severity as Severidad,
      titulo: f.title,
      origen: "general" as const,
    })),
  ];
}

/**
 * Últimos dos meses de KPI y las métricas derivadas del más reciente.
 * Se calculan aquí una vez y se reparten: dashboard, plan financiero e
 * informe leen lo mismo (§11, carga única).
 */
async function leerKpisRecientes(supabase: Cliente, companyId: string) {
  const { data } = await supabase
    .from("kpi_series")
    .select("period, code, name, unit, value, target_value, direction, category")
    .eq("company_id", companyId)
    .order("period", { ascending: false })
    .limit(80);

  const filas = data ?? [];
  const periodos = [...new Set(filas.map((f) => f.period!))].sort().reverse();
  const ultimo = periodos[0] ?? null;
  const anterior = periodos[1] ?? null;

  const valoresDe = (periodo: string | null) => {
    const valores: Record<string, number | null> = {};
    if (!periodo) return valores;
    for (const fila of filas.filter((f) => f.period === periodo)) {
      valores[fila.code!] = fila.value === null ? null : Number(fila.value);
    }
    return valores;
  };

  const mes = { periodo: ultimo ?? "", valores: valoresDe(ultimo) };
  const mesAnterior = anterior
    ? { periodo: anterior, valores: valoresDe(anterior) }
    : null;

  /*
   * El objetivo de cada KPI del último mes.
   *
   * La columna estaba en la base y no la leía nadie: un valor sin objetivo
   * no está ni bien ni mal, así que la pantalla no podía decir nada de él.
   * Con el objetivo sí, y es lo que convierte seis cifras en seis estados.
   */
  const objetivos: Record<string, number | null> = {};
  for (const fila of filas.filter((f) => f.period === ultimo)) {
    objetivos[fila.code!] =
      fila.target_value === null ? null : Number(fila.target_value);
  }

  return {
    periodo: ultimo,
    filas,
    valores: mes.valores,
    objetivos,
    derivados: calcularDerivados(mes, mesAnterior),
  };
}

/**
 * Hitos que condicionan el estado invertible.
 *
 * Vienen del Anexo y de la hoja de ruta. Mientras no existieron, esta lista
 * llegaba vacía y el cálculo los daba por cumplidos sin decirlo: una compañía
 * podía salir «invertible» teniendo pendientes los hitos de producto y
 * tracción que la definición exige.
 */
/**
 * Los hitos, cada uno con su tramo, y los tramos de la hoja de ruta para
 * saber cuál está en curso. Es la misma regla que `resumenDeTramos`: el
 * primero, por orden, que no esté cerrado.
 */
async function leerHitos(
  supabase: Cliente,
  companyId: string,
): Promise<{ hitos: HitoAnexo[]; tramos: TramoLeido[] }> {
  const [{ data }, { data: etapas }] = await Promise.all([
    supabase
      .from("milestones")
      .select("id, title, status, gates_investable, roadmap_stages ( tramo )")
      .eq("company_id", companyId)
      .order("due_date", { nullsFirst: false }),
    supabase
      .from("roadmap_stages")
      .select("tramo, status, closed_at")
      .eq("company_id", companyId)
      .not("tramo", "is", null)
      .order("order_index"),
  ]);

  return {
    hitos: (data ?? []).map((h) => ({
      id: h.id,
      titulo: h.title,
      estado: h.status,
      condicionaInvertible: h.gates_investable,
      tramo: h.roadmap_stages?.tramo ?? null,
    })),
    tramos: (etapas ?? []).map((e) => ({
      tramo: e.tramo!,
      cerrado: Boolean(e.closed_at) || e.status === "completada",
    })),
  };
}

type TramoLeido = { tramo: number; cerrado: boolean };

function tramoEnCursoDe(tramos: TramoLeido[]): number | null {
  return tramos.find((t) => !t.cerrado)?.tramo ?? null;
}

async function leerPesoTecnico(supabase: Cliente): Promise<number> {
  const { data } = await supabase
    .from("platform_settings")
    .select("value")
    .eq("key", "score_preparacion_peso_tecnico")
    .maybeSingle();

  const valor = data?.value as { peso?: number } | null;
  return valor?.peso ?? 2;
}

/**
 * Umbrales del estado invertible, de la configuración.
 *
 * Estaban en una constante de TypeScript, donde IWL no los podía tocar. El
 * documento define «invertible» en prosa y deja los números abiertos, así que
 * son suyos. La constante sigue existiendo como valor por defecto, para que
 * el cálculo funcione aunque la configuración falte.
 */
export async function leerUmbrales(supabase: Cliente) {
  const { data } = await supabase
    .from("platform_settings")
    .select("value")
    .eq("key", "umbrales_invertible")
    .maybeSingle();

  const valor = data?.value as {
    score_tecnico_minimo?: number;
    score_preparacion_minimo?: number;
    runway_minimo_meses?: number;
  } | null;

  return {
    scoreTecnicoMinimo:
      valor?.score_tecnico_minimo ?? UMBRALES_INVERTIBLE.scoreTecnicoMinimo,
    scorePreparacionMinimo:
      valor?.score_preparacion_minimo ?? UMBRALES_INVERTIBLE.scorePreparacionMinimo,
    runwayMinimoMeses:
      valor?.runway_minimo_meses ?? UMBRALES_INVERTIBLE.runwayMinimoMeses,
  };
}

/** Los umbrales sin tener que traer un cliente: los usan acciones y vistas */
export async function leerUmbralesPublicos() {
  const supabase = await clienteServidor();
  return leerUmbrales(supabase);
}

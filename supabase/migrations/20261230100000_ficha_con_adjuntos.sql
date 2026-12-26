-- Varios adjuntos al presentarse (REVISION, 23 y 24 dic).
--
-- La tabla ya sabía de qué tipo es cada documento y quién lo puede abrir.
-- Lo que faltaba es que la ficha de entrada de la mentora los enumere:
-- solo llevaba la prueba del estadio, que era lo único que se podía
-- adjuntar. Van los que llevan tipo, que son los que mandó ella; el NDA y
-- las actas no lo llevan, y siguen sin salir.
--
-- Recreada desde su última definición, con «adjuntos» de más.

CREATE OR REPLACE FUNCTION public.ficha_entrada(p_company uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  c candidaturas%rowtype;
  v_acta record;
  v_prueba text;
  v_ruta text;
begin
  if not app.coordina_company(p_company) then
    raise exception 'La ficha de entrada la ve quien coordina el proyecto.' using errcode = '42501';
  end if;
  select * into c from candidaturas where company_id = p_company order by created_at desc limit 1;
  if not found then return null; end if;

  select a.fecha, a.decision, a.estadio, a.estadio_propuesto into v_acta
  from comite_actas a
  where a.candidatura_id = c.id and a.cerrada_at is not null
  order by a.fecha desc, a.created_at desc limit 1;

  select d.nombre, d.storage_path into v_prueba, v_ruta from candidatura_documentos d where d.id = c.prueba_documento_id;

  return jsonb_build_object(
    'nombre', c.nombre,
    'sector', c.sector,
    'sector_otro', c.sector_otro,
    'one_liner', c.one_liner,
    'web', c.website,
    'pais', c.pais,
    'estadio_declarado', c.estado_declarado,
    'socios', coalesce(c.socios, '[]'::jsonb),
    'equipo_personas', c.equipo_personas,
    'prueba', v_prueba,
    'prueba_ruta', v_ruta,
    'prueba_id', c.prueba_documento_id,
    'adjuntos', (
      select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'nombre', d.nombre, 'tipo', d.tipo) order by d.created_at, d.nombre), '[]'::jsonb)
      from candidatura_documentos d
      where d.candidatura_id = c.id
        and d.tipo is not null
        and d.id is distinct from c.prueba_documento_id
    ),
    'comite', case when v_acta.fecha is null then null else jsonb_build_object(
      'fecha', v_acta.fecha,
      'decision', v_acta.decision,
      'estadio', v_acta.estadio,
      'estadio_propuesto', v_acta.estadio_propuesto) end
  );
end;
$function$;

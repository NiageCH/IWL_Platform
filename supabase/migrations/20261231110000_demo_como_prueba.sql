-- El enlace a una demo cuenta como prueba del estadio (REVISION, 26 dic).
--
-- Un vídeo de demostración rara vez cabe en 25 MB, y no se quieren vídeos en
-- el almacenamiento. Con un documento o un enlace basta.
--
-- El enlace va a `candidatura_enlaces`, con los demás, y la candidatura
-- apunta a él como apunta a su documento. No basta con el tipo: ese campo lo
-- escribe IWL a mano al añadir enlaces.

alter table candidaturas
  add column prueba_enlace_id uuid references candidatura_enlaces(id) on delete set null;
comment on column candidaturas.prueba_enlace_id is
  'El enlace a una demo que mandó como prueba del estadio, solo o con un documento';

drop function public.enviar_candidatura(text, text, text, text, text, estado_entrada, jsonb, uuid, uuid);
drop function app.enviar_candidatura(text, text, text, text, text, estado_entrada, jsonb, uuid, uuid);
drop function app.filtro_candidatura(text, estado_entrada, jsonb, uuid, uuid);

CREATE OR REPLACE FUNCTION app.filtro_candidatura(p_sector text, p_estadio estado_entrada, p_socios jsonb, p_prueba uuid, p_recomendada uuid, p_demo text, OUT filtro text, OUT motivo text)
 RETURNS record
 LANGUAGE plpgsql
 IMMUTABLE
AS $function$
declare
  v_mujeres numeric := coalesce((
    select sum((s ->> 'pct')::numeric) from jsonb_array_elements(coalesce(p_socios, '[]'::jsonb)) s
    where coalesce((s ->> 'mujer')::boolean, false)
  ), 0);
begin
  if v_mujeres <= 50 then
    filtro := 'no_pasa';
    motivo := format(
      'El programa es para proyectos liderados por mujeres: más del 50 %% del capital en manos de mujeres. En vuestra candidatura es el %s %%.',
      app.cifra_pct(v_mujeres)
    );
    return;
  end if;
  if p_estadio = 'idea' then
    if p_recomendada is null then
      filtro := 'no_pasa';
      motivo := 'Un proyecto en idea entra con la recomendación de alguien del equipo de IWL, y la candidatura no la tiene.';
    else
      -- Lo que venga después, sector incluido, se mira al confirmarla
      filtro := 'espera_recomendacion';
      motivo := 'Falta que la persona de IWL que la recomienda lo confirme.';
    end if;
    return;
  end if;
  -- Un documento o un enlace a una demo: con uno basta
  if p_prueba is null and p_demo is null then
    filtro := 'no_pasa';
    motivo := 'Falta la prueba del estadio: un documento que muestre el MVP, el piloto o la facturación, o el enlace a una demo.';
    return;
  end if;
  if p_sector is null or not (p_sector = any (app.sectores_tesis())) then
    filtro := 'revision_manual';
    motivo := 'El sector no es uno de los de la convocatoria: lo revisa el equipo de IWL.';
    return;
  end if;
  filtro := 'pasa';
  motivo := null;
end;
$function$;

CREATE OR REPLACE FUNCTION app.enviar_candidatura(p_token text, p_sector text, p_sector_otro text, p_one_liner text, p_website text, p_estadio estado_entrada, p_socios jsonb, p_prueba uuid, p_recomendada uuid, p_demo text, OUT filtro text, OUT motivo text)
 RETURNS record
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  c candidaturas%rowtype;
  v_socio jsonb;
  v_suma numeric := 0;
  v_mujeres numeric := 0;
  -- En idea no hay prueba: ni documento ni enlace
  v_demo text := case when p_estadio <> 'idea' then nullif(trim(coalesce(p_demo, '')), '') end;
  v_enlace uuid;
begin
  select * into c from candidaturas where token = p_token and token_anulado_at is null for update;
  if not found then
    raise exception 'Ese enlace ya no vale. Escríbenos y te mandamos uno nuevo.' using errcode = '42501';
  end if;
  if c.estado <> 'borrador' then
    raise exception 'Esta candidatura ya está enviada.' using errcode = 'P0001';
  end if;
  if not exists (select 1 from nda_firmas f where f.candidatura_id = c.id) then
    raise exception 'Antes de contarnos nada, acepta el NDA.' using errcode = 'P0001';
  end if;

  if p_estadio is null then
    raise exception 'Dinos en qué estadio estáis.' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_sector), '') = '' then
    raise exception 'Dinos el sector.' using errcode = 'P0001';
  end if;
  if p_sector = 'Otro' and coalesce(trim(p_sector_otro), '') = '' then
    raise exception 'Dinos cuál es el sector.' using errcode = 'P0001';
  end if;

  -- Los socios: al menos uno, cada uno con nombre y su parte, y entre todos el 100 %
  if jsonb_typeof(p_socios) is distinct from 'array' or jsonb_array_length(p_socios) = 0 then
    raise exception 'Dinos quién tiene el capital: al menos un socio.' using errcode = 'P0001';
  end if;
  for v_socio in select * from jsonb_array_elements(p_socios) loop
    if coalesce(trim(v_socio ->> 'nombre'), '') = '' then
      raise exception 'Cada socio con su nombre.' using errcode = 'P0001';
    end if;
    if (v_socio ->> 'pct') is null or (v_socio ->> 'pct')::numeric <= 0 or (v_socio ->> 'pct')::numeric > 100 then
      raise exception 'La parte de cada socio, entre 0 y 100.' using errcode = 'P0001';
    end if;
    v_suma := v_suma + (v_socio ->> 'pct')::numeric;
    if coalesce((v_socio ->> 'mujer')::boolean, false) then
      v_mujeres := v_mujeres + (v_socio ->> 'pct')::numeric;
    end if;
  end loop;
  if abs(v_suma - 100) > 0.01 then
    raise exception 'Las partes de los socios tienen que sumar el 100 %%. Ahora suman el %.', app.cifra_pct(v_suma) || ' %'
      using errcode = 'P0001';
  end if;

  if p_estadio <> 'idea' then
    if v_demo is not null and (v_demo !~* '^https://[^/\s]+\S*$' or length(v_demo) > 500) then
      raise exception 'El enlace a la demo tiene que empezar por https://.' using errcode = 'P0001';
    end if;
    if (p_prueba is null and v_demo is null) or (p_prueba is not null and not exists (
      select 1 from candidatura_documentos d where d.id = p_prueba and d.candidatura_id = c.id
    )) then
      raise exception 'Adjunta la prueba del estadio: un documento que muestre el MVP, el piloto o la facturación, o el enlace a una demo.'
        using errcode = 'P0001';
    end if;
  end if;
  if p_recomendada is not null and not exists (
    select 1 from profiles where id = p_recomendada and is_active and role in ('admin_iwl', 'equipo_iwl')
  ) then
    raise exception 'Esa persona no es del equipo de IWL.' using errcode = 'P0001';
  end if;
  if p_estadio = 'idea' and p_recomendada is null then
    raise exception 'En idea, dinos quién del equipo de IWL os recomienda.' using errcode = 'P0001';
  end if;

  select f.filtro, f.motivo into filtro, motivo
  from app.filtro_candidatura(p_sector, p_estadio, p_socios, p_prueba, case when p_estadio = 'idea' then p_recomendada end, v_demo) f;

  if v_demo is not null then
    insert into candidatura_enlaces (candidatura_id, titulo, url, tipo)
    values (c.id, 'Enlace a una demo', v_demo, 'Demo')
    returning id into v_enlace;
  end if;

  update candidaturas set
    sector = trim(p_sector),
    sector_otro = case when p_sector = 'Otro' then trim(p_sector_otro) end,
    one_liner = nullif(trim(coalesce(p_one_liner, '')), ''),
    website = nullif(trim(coalesce(p_website, '')), ''),
    estado_declarado = p_estadio,
    socios = p_socios,
    liderazgo_femenino_pct = round(v_mujeres, 2),
    prueba_documento_id = case when p_estadio <> 'idea' then p_prueba end,
    prueba_enlace_id = v_enlace,
    recomendada_por = case when p_estadio = 'idea' then p_recomendada end,
    recomendacion = case when p_estadio = 'idea' then 'pendiente' end,
    filtro = enviar_candidatura.filtro,
    filtro_motivo = enviar_candidatura.motivo,
    filtro_at = now(),
    enviada_at = now(),
    estado = 'presentada'
  where id = c.id;

  if filtro in ('pasa', 'revision_manual') then
    perform app.avisar_candidatura_nueva(c.id);
  elsif filtro = 'espera_recomendacion' then
    insert into avisos (tipo, candidatura_id, para) values ('recomendacion_pendiente', c.id, p_recomendada);
  end if;

  insert into candidatura_eventos (candidatura_id, tipo, titulo, detalle)
  values (c.id, 'nota', 'Filtro: ' || case filtro
            when 'pasa' then 'pasa'
            when 'no_pasa' then 'no pasa'
            when 'revision_manual' then 'revisión manual'
            else 'en espera de la recomendación' end,
          motivo);
end;
$function$;

-- `p_demo` puede faltar: entre la migración y el despliegue, el código
-- anterior sigue llamando sin él.
create function public.enviar_candidatura(
  p_token text, p_sector text, p_sector_otro text, p_one_liner text, p_website text,
  p_estadio estado_entrada, p_socios jsonb, p_prueba uuid, p_recomendada uuid, p_demo text default null
) returns table (filtro text, motivo text)
language sql set search_path = public
as $$ select * from app.enviar_candidatura(p_token, p_sector, p_sector_otro, p_one_liner, p_website, p_estadio, p_socios, p_prueba, p_recomendada, p_demo) $$;

-- Solo la llama el servidor, como antes
revoke all on function app.enviar_candidatura(text, text, text, text, text, estado_entrada, jsonb, uuid, uuid, text) from public, anon, authenticated;
grant execute on function app.enviar_candidatura(text, text, text, text, text, estado_entrada, jsonb, uuid, uuid, text) to service_role;
revoke all on function public.enviar_candidatura(text, text, text, text, text, estado_entrada, jsonb, uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.enviar_candidatura(text, text, text, text, text, estado_entrada, jsonb, uuid, uuid, text) to service_role;

/*
 * Abrir un enlace de la candidatura dejando constancia, como con los
 * documentos: IWL, cualquiera; quien es mentor de la compañía, solo el de la
 * prueba. Cerrada, solo dirección.
 */
create function public.abrir_enlace_candidatura(p_enlace uuid)
returns table (url text, candidatura_id uuid)
language plpgsql security definer set search_path = public
as $$
declare
  e candidatura_enlaces%rowtype;
  c candidaturas%rowtype;
  v_quien text;
  v_que text;
begin
  select * into e from candidatura_enlaces where id = p_enlace;
  select * into c from candidaturas where id = e.candidatura_id;
  if auth.uid() is null or c.id is null or not app.candidatura_abierta_o_direccion(c.id) or not (
    app.is_iwl()
    or (e.id = c.prueba_enlace_id and c.company_id is not null and app.can_read_company(c.company_id) and app.es_mentor_de(c.company_id))
  ) then
    raise exception 'Ese enlace no lo puedes abrir.' using errcode = '42501';
  end if;

  select nullif(trim(concat_ws(' ', full_name, last_name)), '') into v_quien from profiles where id = auth.uid();
  v_que := 'abrió «' || e.titulo || ' · ' || coalesce(substring(e.url from '^https?://([^/?#]+)'), 'sin dominio') || '»';
  insert into candidatura_eventos (candidatura_id, tipo, ocurrido_on, titulo, created_by)
  values (c.id, 'documento', app.hoy_madrid(), coalesce(v_quien, 'Alguien sin nombre') || ' ' || v_que, auth.uid());

  -- Mirar lo que ha mandado es revisarla
  if app.is_iwl() then
    perform app.empezar_revision(c.id, v_que);
  end if;

  return query select e.url, c.id;
end;
$$;
revoke all on function public.abrir_enlace_candidatura(uuid) from public, anon;
grant execute on function public.abrir_enlace_candidatura(uuid) to authenticated;

-- La ficha de la mentora, con el enlace: solo de dónde es, y se abre por su id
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
    'demo', (
      select jsonb_build_object('id', e.id, 'dominio', substring(e.url from '^https?://([^/?#]+)'))
      from candidatura_enlaces e where e.id = c.prueba_enlace_id
    ),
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

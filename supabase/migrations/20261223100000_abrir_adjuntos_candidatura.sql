-- =============================================================================
-- Lo que adjunta una candidata: quién lo abre, y que quede constancia
-- (REVISION, 23 dic)
--
-- IWL no podía abrir desde el Embudo lo que una candidata adjuntaba al
-- presentarse: la ficha enseñaba el nombre y nada más. Abrirlo ya era
-- posible (`abrirDocumentoCandidata`); faltaba decidir quién y dejar
-- rastro, porque es documentación de terceros bajo NDA.
--
-- Quién abre un documento de la carpeta de una candidatura:
--
--   · dirección y equipo IWL, todo;
--   · la propia candidata, lo suyo (como hasta ahora);
--   · las fundadoras de la compañía que nació de ella, todo: es su material;
--   · la mentora de esa compañía, **solo la prueba del estadio**: es «lo que
--     presentó ella» que se decidió enseñarle el 23 nov. No el NDA, ni las
--     actas, ni lo de las reuniones;
--   · nadie más. Hasta hoy `puede_ver_expediente` dejaba leer la carpeta
--     entera a cualquiera que leyera la compañía: también al lector externo
--     y al revisor de Niage, y a la mentora, el NDA y las actas.
-- =============================================================================

alter type tipo_evento_candidatura add value if not exists 'documento';

/**
 * Fundadora de la compañía de verdad: con el papel en la compañía y en su
 * perfil. Un lector externo se vincula a la compañía con el papel
 * «fundadora» —en la semilla, la cuenta de revisión del lector—, y con
 * `fundadora_de` a secas abriría la carpeta entera de la candidatura.
 */
create or replace function app.es_fundadora_de(p_company uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select app.fundadora_de(p_company) and coalesce(app.actor_role() = 'fundadora', false)
$$;

/**
 * Si quien llama puede abrir este documento. Una sola regla para la fila,
 * para el almacén y para la función que lo abre.
 */
create or replace function app.puede_abrir_documento_candidatura(p_documento uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from candidatura_documentos d
    join candidaturas c on c.id = d.candidatura_id
    where d.id = p_documento
      and app.candidatura_abierta_o_direccion(c.id)
      and (
        app.is_iwl()
        or c.id = app.mi_candidatura_id()
        or (
          c.company_id is not null
          and app.can_read_company(c.company_id)
          and (
            app.es_fundadora_de(c.company_id)
            or (app.es_mentor_de(c.company_id) and c.prueba_documento_id = d.id)
          )
        )
      )
  )
$$;

/**
 * El almacén pregunta por la ruta, no por la fila. Para quien no es IWL ni
 * la candidata: fundadora de su compañía, todo; mentora, solo el fichero de
 * la prueba.
 */
create or replace function app.puede_leer_objeto_candidatura(p_ruta text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_candidatura uuid;
  v_company uuid;
begin
  begin
    v_candidatura := (storage.foldername(p_ruta))[1]::uuid;
  exception when others then
    return false;
  end;

  select company_id into v_company from candidaturas where id = v_candidatura;
  if v_company is null or not app.can_read_company(v_company) then
    return false;
  end if;

  if app.es_fundadora_de(v_company) then
    return true;
  end if;

  if app.es_mentor_de(v_company) then
    return exists (
      select 1
      from candidaturas c
      join candidatura_documentos d on d.id = c.prueba_documento_id
      where c.id = v_candidatura and d.storage_path = p_ruta
    );
  end if;

  return false;
end;
$$;

/*
 * Lo que queda de `puede_ver_expediente`: las peticiones del due diligence
 * de antes del 10 nov, que son títulos, no ficheros. Las ven las
 * fundadoras y la mentora de la compañía; ya no el lector ni el revisor.
 */
create or replace function app.puede_ver_expediente(p_candidatura uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from candidaturas c
    where c.id = p_candidatura
      and c.company_id is not null
      and app.can_read_company(c.company_id)
      and (app.es_fundadora_de(c.company_id) or app.es_mentor_de(c.company_id))
  )
$$;

drop policy if exists documentos_equipo_compania on candidatura_documentos;
create policy documentos_equipo_compania on candidatura_documentos
  for select to authenticated
  using (app.puede_abrir_documento_candidatura(id));

drop policy if exists candidaturas_doc_select on storage.objects;
create policy candidaturas_doc_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'candidaturas'
    and (
      app.is_iwl()
      or ((storage.foldername(name))[1])::uuid = app.mi_candidatura_id()
      or app.puede_leer_objeto_candidatura(name)
    )
  );

/**
 * Abrir un documento: dice dónde está y deja constancia.
 *
 * Devuelve la ruta; la dirección firmada la pide la pantalla con la misma
 * sesión, así que el almacén vuelve a decidir. Lo que abren IWL o la
 * mentora queda en «Qué ha pasado» de la candidatura: quién, qué y cuándo.
 * Lo que abre la candidata, o una fundadora, es suyo y no se apunta.
 */
create or replace function public.abrir_documento_candidatura(p_documento uuid)
returns table (ruta text, candidatura_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  d candidatura_documentos%rowtype;
  v_company uuid;
  v_quien text;
begin
  if auth.uid() is null or not app.puede_abrir_documento_candidatura(p_documento) then
    raise exception 'Ese documento no lo puedes abrir.' using errcode = '42501';
  end if;

  select * into d from candidatura_documentos where id = p_documento;
  select company_id into v_company from candidaturas where id = d.candidatura_id;

  if app.is_iwl() or (v_company is not null and app.es_mentor_de(v_company)) then
    select nullif(trim(concat_ws(' ', full_name, last_name)), '')
      into v_quien from profiles where id = auth.uid();
    insert into candidatura_eventos (candidatura_id, tipo, ocurrido_on, titulo, created_by)
    values (
      d.candidatura_id,
      'documento',
      app.hoy_madrid(),
      coalesce(v_quien, 'Alguien sin nombre') || ' abrió «' || d.nombre || '»',
      auth.uid()
    );
  end if;

  return query select d.storage_path, d.candidatura_id;
end;
$$;

revoke all on function public.abrir_documento_candidatura(uuid) from public, anon;
grant execute on function public.abrir_documento_candidatura(uuid) to authenticated;

/*
 * La ficha de entrada da también el id de la prueba: la mentora la abre
 * con `abrir_documento_candidatura`, que deja constancia. Antes la pantalla
 * firmaba la ruta al pintarse, sin rastro de que la hubiera abierto.
 * Recreada desde su última definición (la del 23 nov), con `prueba_id`.
 */
create or replace function public.ficha_entrada(p_company uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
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
    'comite', case when v_acta.fecha is null then null else jsonb_build_object(
      'fecha', v_acta.fecha,
      'decision', v_acta.decision,
      'estadio', v_acta.estadio,
      'estadio_propuesto', v_acta.estadio_propuesto) end
  );
end;
$$;

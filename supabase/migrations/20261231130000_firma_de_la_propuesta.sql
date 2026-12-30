-- =============================================================================
-- El Acuerdo dentro de la propuesta, y su firma en la plataforma
-- (REVISION, 30 dic)
--
-- Hasta ahora la propuesta era solo el Anexo: el Acuerdo general se firmaba
-- fuera y aquí se anotaba la fecha. Tres piezas:
--   · `acuerdo_plantillas`: el texto, por versiones que no se editan. Lo
--     valida Luciana y lo pega dirección en Programa; aquí no se redacta.
--   · Al proponer, la copia de la propuesta se lleva el texto completado: lo
--     que ella lee, acepta y firma es exactamente eso.
--   · `anexo_firmas`: quién firmó qué copia, con su rastro. Firman todas las
--     personas que dice la propuesta y después IWL.
--
-- Sin plantilla lista, todo sigue como estaba: se firma fuera y se anota.
-- =============================================================================

create table acuerdo_plantillas (
  id uuid primary key default gen_random_uuid(),
  version int not null unique,
  texto text not null check (length(trim(texto)) > 0),
  hash text not null,
  created_at timestamptz not null default now(),
  created_by uuid references profiles(id) on delete set null
);

comment on table acuerdo_plantillas is
  'Versiones del Acuerdo de incorporación. Ninguna se edita ni se borra: cada propuesta lleva la suya completada.';

/** Lo que impide usar una plantilla, o nulo. La misma lista que `MARCADORES_ACUERDO`, en `lib/acuerdo-texto.ts` */
create function app.problema_plantilla_acuerdo(p_texto text)
returns text
language plpgsql
immutable
as $$
declare
  v_malos text[];
  v_hueco text;
begin
  select coalesce(array_agg(distinct m[1] || m[2]), '{}') into v_malos
  from regexp_matches(coalesce(p_texto, ''), '\{\{\s*([#/]?)\s*([^{}]*?)\s*\}\}', 'g') as m
  where m[1] <> '' or m[2] not in ('startup', 'sociedad', 'cif', 'firmantes', 'lugar');
  if cardinality(v_malos) > 0 then
    return 'La plantilla del Acuerdo tiene marcadores que la plataforma no conoce: ' || array_to_string(v_malos, ', ');
  end if;
  v_hueco := substring(regexp_replace(p_texto, '\{\{[^{}]*\}\}', '', 'g') from '\[[^\]\n]{0,250}\]');
  if v_hueco is not null then
    return 'La plantilla del Acuerdo tiene huecos sin rellenar, como ' || v_hueco || '. Cámbialos por un marcador o por el texto.';
  end if;
  return null;
end;
$$;

create function app.numerar_plantilla_acuerdo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.version := coalesce((select max(version) from acuerdo_plantillas), 0) + 1;
  new.hash := encode(sha256(convert_to(new.texto, 'UTF8')), 'hex');
  new.created_by := coalesce(auth.uid(), new.created_by);
  return new;
end;
$$;

create trigger acuerdo_plantillas_numerar
  before insert on acuerdo_plantillas
  for each row execute function app.numerar_plantilla_acuerdo();

create function app.guard_plantilla_acuerdo()
returns trigger
language plpgsql
as $$
begin
  -- Al borrar a quien la escribió, su nombre se vacía solo: eso no es editarla
  if tg_op = 'UPDATE' and new.created_by is null
     and (to_jsonb(new) - 'created_by') = (to_jsonb(old) - 'created_by') then
    return new;
  end if;
  raise exception 'Una versión del Acuerdo no se edita ni se borra. Guarda una nueva.' using errcode = '42501';
end;
$$;

create trigger acuerdo_plantillas_inmutable
  before update or delete on acuerdo_plantillas
  for each row execute function app.guard_plantilla_acuerdo();

alter table acuerdo_plantillas enable row level security;
create policy acuerdo_plantillas_leer on acuerdo_plantillas
  for select to authenticated using (app.is_iwl());
create policy acuerdo_plantillas_nueva on acuerdo_plantillas
  for insert to authenticated with check (app.is_admin());

-- -----------------------------------------------------------------------------
-- La copia de la propuesta lleva el Acuerdo
-- -----------------------------------------------------------------------------

/*
 * El Acuerdo completado para esta compañía. Las cifras no van aquí: están
 * en el Anexo, y repetirlas sería dos sitios que pueden no coincidir. Nulo
 * si no hay plantilla lista o la compañía ya tiene su Acuerdo: un Anexo
 * que se renueva no vuelve a firmarlo.
 */
create function app.acuerdo_para(a annexes)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  p acuerdo_plantillas%rowtype;
  co companies%rowtype;
  v_texto text;
  v_firmantes text;
  v_dato record;
begin
  select * into co from companies where id = a.company_id;
  if co.tramo is distinct from 'entrada' then return null; end if;
  select * into p from acuerdo_plantillas order by version desc limit 1;
  if p.id is null or app.problema_plantilla_acuerdo(p.texto) is not null then return null; end if;

  select string_agg(
           (f ->> 'nombre') || case when f ->> 'calidad' = 'representante' then ', en nombre de la sociedad' else ', a título personal' end,
           '; ' order by n)
  into v_firmantes
  from jsonb_array_elements(a.firmantes) with ordinality as x(f, n);

  v_texto := p.texto;
  for v_dato in
    select * from (values
      ('startup', co.name),
      ('sociedad', case when co.situacion_societaria = 'constituida' then nullif(trim(co.denominacion_social), '') end),
      ('cif', case when co.situacion_societaria = 'constituida' then nullif(trim(co.cif), '') end),
      ('firmantes', v_firmantes),
      ('lugar', (select value #>> '{}' from platform_settings where key = 'nda_lugar'))
    ) as d(clave, valor)
  loop
    v_texto := regexp_replace(
      v_texto,
      '\{\{\s*' || v_dato.clave || '\s*\}\}',
      -- Sin marcas dentro de un dato, y la barra no es una referencia al patrón
      replace(regexp_replace(
        coalesce(v_dato.valor, case v_dato.clave
          when 'sociedad' then 'sociedad pendiente de constituir'
          when 'cif' then 'pendiente de constituir'
          when 'lugar' then 'Málaga'
          else '—' end),
        '[{}\[\]]|\*\*|[\r\n]+', ' ', 'g'), '\', '\\'),
      'g');
  end loop;

  return jsonb_build_object(
    'plantilla_version', p.version,
    'texto', v_texto,
    'hash', encode(sha256(convert_to(v_texto, 'UTF8')), 'hex')
  );
end;
$$;

/** La última propuesta de un Anexo: la que ella tiene delante */
create function app.propuesta_vigente(p_annex uuid)
returns anexo_versiones
language sql
stable
security definer
set search_path = public
as $$
  select v from anexo_versiones v
  where v.annex_id = p_annex and v.momento = 'propuesto'
  order by v.created_at desc
  limit 1
$$;

create or replace function app.copiar_version_anexo()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_momento text;
  v_autor   uuid := auth.uid();
  v_acuerdo jsonb;
begin
  if new.status = 'propuesto' and (tg_op = 'INSERT' or old.status is distinct from 'propuesto') then
    v_momento := 'propuesto';
    v_acuerdo := app.acuerdo_para(new);
  elsif new.status = 'firmado' and (tg_op = 'INSERT' or old.status is distinct from 'firmado') then
    v_momento := 'firmado';
    -- El que se aceptó, no el de la plantilla de hoy
    v_acuerdo := (app.propuesta_vigente(new.id)).contenido -> 'acuerdo';
  else
    return new;
  end if;

  insert into anexo_versiones (annex_id, company_id, momento, contenido, autor_id, autor_nombre)
  values (
    new.id,
    new.company_id,
    v_momento,
    app.contenido_anexo(new) || case when v_acuerdo is null then '{}'::jsonb else jsonb_build_object('acuerdo', v_acuerdo) end,
    v_autor,
    (select nullif(trim(concat_ws(' ', full_name, last_name)), '') from profiles where id = v_autor)
  );
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Las firmas
-- -----------------------------------------------------------------------------

create table anexo_firmas (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  annex_id uuid not null references annexes(id) on delete cascade,
  /** La copia que se firmó: el Acuerdo, las cifras y la hoja de ruta */
  version_id uuid not null references anexo_versiones(id) on delete cascade,
  parte text not null check (parte in ('fundadora', 'iwl')),
  nombre text not null check (length(trim(nombre)) > 0),
  calidad text not null check (calidad in ('representante', 'personal')),
  documento text,
  cargo text,
  correo text,
  profile_id uuid references profiles(id) on delete set null,
  /** De toda la copia, no solo del texto del Acuerdo */
  contenido_hash text not null,
  firmado_at timestamptz not null default now(),
  ip text,
  ua text,
  check (parte = 'iwl' or length(trim(coalesce(documento, ''))) > 0)
);

comment on table anexo_firmas is
  'Firmas de una propuesta de Acuerdo aceptada, con su rastro. Solo las escriben las funciones de firma.';

create unique index anexo_firmas_una on anexo_firmas (version_id, parte, nombre, calidad);
create unique index anexo_firmas_una_iwl on anexo_firmas (version_id) where parte = 'iwl';
create index anexo_firmas_anexo on anexo_firmas (annex_id);

-- De integridad: vale también con la clave de servicio
create function app.guard_firma_anexo()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'UPDATE' then
    -- Borrar la cuenta vacía su id; el nombre, el documento y el correo quedan
    if new.profile_id is null and (to_jsonb(new) - 'profile_id') = (to_jsonb(old) - 'profile_id') then return new; end if;
    raise exception 'Una firma no se edita.' using errcode = '42501';
  end if;
  if exists (select 1 from annexes where id = old.annex_id)
     and exists (select 1 from companies where id = old.company_id) then
    raise exception 'Una firma no se borra.' using errcode = '42501';
  end if;
  return old;
end;
$$;

create trigger anexo_firmas_inmutable
  before update or delete on anexo_firmas
  for each row execute function app.guard_firma_anexo();

alter table anexo_firmas enable row level security;

-- Llevan su documento de identidad: las firmantes e IWL, no el mentor ni quien solo lee.
-- Sin mirar si la compañía está cerrada: lo que firmó sigue siendo suyo
create policy anexo_firmas_leer on anexo_firmas
  for select to authenticated using (
    app.is_iwl()
    or exists (
      select 1 from company_members m
      where m.company_id = anexo_firmas.company_id and m.profile_id = auth.uid() and m.member_role = 'fundadora'
    )
  );

/** Cuántas personas de las que dice la propuesta no la han firmado todavía */
create function app.firmas_que_faltan(v anexo_versiones)
returns int
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::int
  from jsonb_array_elements(v.contenido -> 'firmantes') f
  where not exists (
    select 1 from anexo_firmas x
    where x.version_id = v.id and x.parte = 'fundadora'
      and x.nombre = f ->> 'nombre' and x.calidad = f ->> 'calidad'
  )
$$;

/*
 * El aviso a dirección llega cuando le toca: con el Acuerdo dentro, al
 * firmar la última; sin él, al aceptar, como hasta ahora.
 */
create or replace function app.avisos_de_anexo_aceptado()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if new.status = 'aceptado' and (tg_op = 'INSERT' or old.status is distinct from 'aceptado') then
    if (app.propuesta_vigente(new.id)).contenido -> 'acuerdo' is null then
      insert into avisos (tipo, company_id, annex_id, profile_id)
      values ('anexo_aceptado', new.company_id, new.id, new.aceptado_por);
    end if;
  elsif tg_op = 'UPDATE' and old.status = 'aceptado' and new.status is distinct from 'aceptado' then
    update avisos set cerrado_at = now(), cerrado_por = auth.uid()
    where annex_id = new.id and tipo = 'anexo_aceptado' and cerrado_at is null;
  end if;
  return new;
end;
$$;

/*
 * Firma ella. Con la clave de servicio, porque la IP y el navegador solo
 * los sabe el servidor: quién es se comprueba aquí con `p_profile`.
 *
 * Quien firma en nombre de la sociedad y además a título personal lo hace
 * de una vez. Una cuenta no firma con dos nombres: cada una firma lo suyo.
 */
create function public.firmar_propuesta(
  p_version uuid,
  p_profile uuid,
  p_nombre text,
  p_documento text,
  p_ip text,
  p_ua text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  a annexes%rowtype;
  v anexo_versiones%rowtype;
  v_correo text;
begin
  select x.* into a from annexes x
  join anexo_versiones w on w.annex_id = x.id
  where w.id = p_version
  for update of x;
  if a.id is null then
    raise exception 'Esa propuesta ya no está. Vuelve a cargar la página.' using errcode = 'P0001';
  end if;

  select email into v_correo from profiles where id = p_profile and is_active;
  if v_correo is null or not exists (
    select 1 from company_members
    where company_id = a.company_id and profile_id = p_profile and member_role = 'fundadora'
  ) then
    raise exception 'El Acuerdo lo firma el equipo fundador, cada persona desde su cuenta.' using errcode = '42501';
  end if;

  v := app.propuesta_vigente(a.id);
  if v.id is distinct from p_version or a.status <> 'aceptado' then
    raise exception 'La propuesta ha cambiado desde que abriste esta página. Vuelve a cargarla antes de firmar.' using errcode = 'P0001';
  end if;
  if v.contenido -> 'acuerdo' is null then
    raise exception 'Esta propuesta no lleva el texto del Acuerdo: se firma aparte.' using errcode = 'P0001';
  end if;
  if not exists (select 1 from jsonb_array_elements(v.contenido -> 'firmantes') f where f ->> 'nombre' = p_nombre) then
    raise exception 'Ese nombre no está entre quienes firman el Acuerdo.' using errcode = 'P0001';
  end if;
  if exists (select 1 from anexo_firmas where version_id = v.id and parte = 'fundadora' and nombre = p_nombre) then
    raise exception '% ya ha firmado.', p_nombre using errcode = 'P0001';
  end if;
  if exists (select 1 from anexo_firmas where version_id = v.id and parte = 'fundadora' and profile_id = p_profile) then
    raise exception 'Ya has firmado con esta cuenta. Las demás personas firman desde la suya.' using errcode = 'P0001';
  end if;

  insert into anexo_firmas (company_id, annex_id, version_id, parte, nombre, calidad, documento, correo, profile_id, contenido_hash, ip, ua)
  select distinct a.company_id, a.id, v.id, 'fundadora', p_nombre, f ->> 'calidad', trim(p_documento), v_correo, p_profile,
         encode(sha256(convert_to(v.contenido::text, 'UTF8')), 'hex'), p_ip, p_ua
  from jsonb_array_elements(v.contenido -> 'firmantes') f
  where f ->> 'nombre' = p_nombre;

  insert into activity_log (company_id, actor_id, entity, entity_id, action, detail)
  values (a.company_id, p_profile, 'annexes', a.id, 'propuesta_firmada', jsonb_build_object('copia', v.id));

  if app.firmas_que_faltan(v) = 0 then
    insert into avisos (tipo, company_id, annex_id, profile_id) values ('anexo_aceptado', a.company_id, a.id, p_profile);
  end if;
end;
$$;

/*
 * Firma IWL: la persona elegida en Programa, que es quien sale en el texto,
 * y solo cuando han firmado todas. Lo que pasa después —a incubación, sus
 * KPI— es `app.firmar_acuerdo`, el mismo de siempre: se le presenta la
 * identidad de quien contrafirma para que valgan sus comprobaciones y su
 * registro.
 */
create function public.contrafirmar_propuesta(
  p_version uuid,
  p_profile uuid,
  p_stage company_stage,
  p_tech_profile company_tech_profile,
  p_ip text,
  p_ua text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  a annexes%rowtype;
  v anexo_versiones%rowtype;
  v_quien jsonb;
begin
  select value into v_quien from platform_settings where key = 'mentor_contrafirmante';
  if coalesce(v_quien ->> 'profile_id', '') <> p_profile::text
     or not exists (select 1 from profiles where id = p_profile and role = 'admin_iwl' and is_active) then
    raise exception 'El Acuerdo lo contrafirma quien firma por IWL, desde su propia cuenta. Se elige en Administración → Programa.'
      using errcode = '42501';
  end if;

  select x.* into a from annexes x
  join anexo_versiones w on w.annex_id = x.id
  where w.id = p_version
  for update of x;
  if a.id is not null then v := app.propuesta_vigente(a.id); end if;
  if a.id is null or v.id is distinct from p_version or a.status <> 'aceptado' then
    raise exception 'La propuesta ha cambiado desde que abriste esta página. Vuelve a cargarla antes de firmar.' using errcode = 'P0001';
  end if;
  if v.contenido -> 'acuerdo' is null then
    raise exception 'Esta propuesta no lleva el texto del Acuerdo: se firma aparte y se anota.' using errcode = 'P0001';
  end if;
  if app.firmas_que_faltan(v) > 0 then
    raise exception 'Falta que firmen todas las personas del equipo fundador: IWL firma después.' using errcode = 'P0001';
  end if;

  insert into anexo_firmas (company_id, annex_id, version_id, parte, nombre, calidad, cargo, correo, profile_id, contenido_hash, ip, ua)
  values (a.company_id, a.id, v.id, 'iwl', v_quien ->> 'nombre', 'representante', v_quien ->> 'cargo',
          (select email from profiles where id = p_profile), p_profile,
          encode(sha256(convert_to(v.contenido::text, 'UTF8')), 'hex'), p_ip, p_ua);

  perform set_config('request.jwt.claims', jsonb_build_object('sub', p_profile, 'role', 'authenticated')::text, true);
  perform app.firmar_acuerdo(a.company_id, p_stage, p_tech_profile, null, null, (now() at time zone 'Europe/Madrid')::date);
end;
$$;

revoke execute on function public.firmar_propuesta(uuid, uuid, text, text, text, text) from public, anon, authenticated;
grant execute on function public.firmar_propuesta(uuid, uuid, text, text, text, text) to service_role;
revoke execute on function public.contrafirmar_propuesta(uuid, uuid, company_stage, company_tech_profile, text, text) from public, anon, authenticated;
grant execute on function public.contrafirmar_propuesta(uuid, uuid, company_stage, company_tech_profile, text, text) to service_role;

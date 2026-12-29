-- =============================================================================
-- El Acuerdo de colaboración de mentor, firmado en la plataforma
-- (REVISION, 28 dic)
--
-- Hasta que firman las dos partes, un mentor no tiene acceso a nada de
-- ninguna compañía: es la confidencialidad de la cláusula 9, y la impone la
-- base. Tres piezas:
--   · `mentor_plantillas`: el texto, por versiones que no se editan.
--   · `mentor_documentos`: lo firmado. El Acuerdo con su Anexo I, en un solo
--     texto con un solo hash, y cada Anexo I que lo sustituye después.
--   · `mentor_margenes`: los mentores que ya acompañaban a una compañía
--     antes de esto. No se les corta de golpe: la semana empieza a contar
--     cuando hay un texto que firmar, no al desplegar.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- La plantilla
-- -----------------------------------------------------------------------------

create table mentor_plantillas (
  id uuid primary key default gen_random_uuid(),
  version int not null unique,
  texto text not null check (length(trim(texto)) > 0),
  hash text not null,
  created_at timestamptz not null default now(),
  created_by uuid references profiles(id) on delete set null
);

comment on table mentor_plantillas is
  'Versiones del Acuerdo de mentor con su Anexo I. Ninguna se edita ni se borra: una firma apunta a la que vio.';

-- La misma lista que `MARCADORES_MENTOR`, en `lib/mentor-texto.ts`
create or replace function app.marcadores_mentor_desconocidos(p_texto text)
returns text[]
language sql
immutable
as $$
  select coalesce(array_agg(distinct m[1] || m[2]), '{}')
  from regexp_matches(coalesce(p_texto, ''), '\{\{\s*([#/]?)\s*([^{}]*?)\s*\}\}', 'g') as m
  where m[1] <> '' or m[2] not in (
    'lugar', 'nombre_apellidos', 'documento', 'domicilio', 'correo', 'telefono', 'trayectoria',
    'areas', 'sectores', 'disponibilidad', 'relaciones', 'perfil_publico')
$$;

/** Lo que impide firmar con una plantilla, o nulo si se puede */
create or replace function app.problema_plantilla_mentor(p_texto text)
returns text
language plpgsql
immutable
as $$
declare
  v_desconocidos text[] := app.marcadores_mentor_desconocidos(p_texto);
  v_hueco text;
begin
  if cardinality(v_desconocidos) > 0 then
    return 'La plantilla del Acuerdo de mentor tiene marcadores que la plataforma no conoce: ' || array_to_string(v_desconocidos, ', ');
  end if;
  if p_texto !~ '(^|\n)###\s+ANEXO I(\s|$)' then
    return 'La plantilla del Acuerdo de mentor no lleva su Anexo I: falta la sección «### ANEXO I».';
  end if;
  v_hueco := substring(regexp_replace(p_texto, '\{\{[^{}]*\}\}', '', 'g') from '\[[^\]\n]{0,80}\]');
  if v_hueco is not null then
    return 'La plantilla del Acuerdo de mentor tiene huecos sin rellenar, como ' || v_hueco || '. Cámbialos por un marcador o por el texto.';
  end if;
  return null;
end;
$$;

create or replace function app.numerar_plantilla_mentor()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if cardinality(app.marcadores_mentor_desconocidos(new.texto)) > 0 then
    raise exception '%', app.problema_plantilla_mentor(new.texto) using errcode = 'P0001';
  end if;
  new.version := coalesce((select max(version) from mentor_plantillas), 0) + 1;
  new.hash := encode(sha256(convert_to(new.texto, 'UTF8')), 'hex');
  new.created_by := coalesce(new.created_by, auth.uid());
  return new;
end;
$$;

create trigger mentor_plantillas_numerar
  before insert on mentor_plantillas
  for each row execute function app.numerar_plantilla_mentor();

create or replace function app.guard_plantilla_mentor()
returns trigger
language plpgsql
as $$
begin
  -- Al borrar a quien la escribió, su nombre se vacía solo: eso no es editarla
  if tg_op = 'UPDATE' and new.created_by is null
     and (new.id, new.version, new.texto, new.hash, new.created_at)
         is not distinct from (old.id, old.version, old.texto, old.hash, old.created_at) then
    return new;
  end if;
  raise exception 'Una versión del Acuerdo de mentor no se edita ni se borra. Guarda una nueva.'
    using errcode = '42501';
end;
$$;

create trigger mentor_plantillas_inmutable
  before update or delete on mentor_plantillas
  for each row execute function app.guard_plantilla_mentor();

alter table mentor_plantillas enable row level security;

-- La lee dirección, que la gestiona, y el mentor, que la firma
create policy mentor_plantillas_leer on mentor_plantillas
  for select to authenticated using (app.is_admin() or app.actor_role() = 'mentor');
create policy mentor_plantillas_nueva on mentor_plantillas
  for insert to authenticated with check (app.is_admin());

-- -----------------------------------------------------------------------------
-- Lo firmado
-- -----------------------------------------------------------------------------

create table mentor_documentos (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  tipo text not null check (tipo in ('acuerdo', 'anexo_i')),
  /** El Anexo I del Acuerdo es el 1; cada sustitutivo suma */
  numero int not null,
  plantilla_id uuid not null references mentor_plantillas(id) on delete restrict,
  plantilla_version int not null,
  /** Los datos del Anexo I con los que se completó el texto */
  datos jsonb not null,
  texto text not null,
  texto_hash text not null,
  created_at timestamptz not null default now(),

  firmado_at timestamptz not null default now(),
  firmante_nombre text not null,
  firmante_documento text not null,
  firmante_correo text,
  firmado_ip text,
  firmado_ua text,

  contrafirmado_at timestamptz,
  contrafirmante_id uuid references profiles(id) on delete set null,
  contrafirmante_nombre text,
  contrafirmante_cargo text,
  contrafirmante_correo text,
  contrafirmado_ip text,
  contrafirmado_ua text,

  /** Lo corrigió y firmó otro antes de que IWL contrafirmara este */
  retirado_at timestamptz,
  check (contrafirmado_at is null or retirado_at is null),
  check (contrafirmado_at is null or contrafirmante_nombre is not null)
);

comment on table mentor_documentos is
  'Acuerdos de mentor y sus Anexos I sustitutivos, con el texto exacto y el rastro de cada firma. Solo los escriben las funciones de firma.';

create index mentor_documentos_persona on mentor_documentos (profile_id, tipo, contrafirmado_at);
-- Uno pendiente de contrafirma como mucho, de cada clase
create unique index mentor_documentos_un_pendiente on mentor_documentos (profile_id, tipo)
  where contrafirmado_at is null and retirado_at is null;

create or replace function app.preparar_documento_mentor()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.texto_hash := encode(sha256(convert_to(new.texto, 'UTF8')), 'hex');
  new.numero := coalesce((select max(numero) from mentor_documentos where profile_id = new.profile_id), 0) + 1;
  select version into new.plantilla_version from mentor_plantillas where id = new.plantilla_id;
  return new;
end;
$$;

create trigger mentor_documentos_preparar
  before insert on mentor_documentos
  for each row execute function app.preparar_documento_mentor();

-- Lo firmado no se edita: solo se contrafirma o se retira, y una vez
create or replace function app.guard_documento_mentor()
returns trigger
language plpgsql
as $$
declare
  -- Lo único que puede cambiar después de firmar
  v_libres text[] := array['contrafirmado_at', 'contrafirmante_id', 'contrafirmante_nombre', 'contrafirmante_cargo',
                           'contrafirmante_correo', 'contrafirmado_ip', 'contrafirmado_ua', 'retirado_at'];
begin
  if tg_op = 'DELETE' then
    -- Se borra la cuenta entera: sus documentos se van con ella
    if pg_trigger_depth() > 1 then return old; end if;
    raise exception 'Un Acuerdo de mentor firmado no se borra.' using errcode = '42501';
  end if;
  if (to_jsonb(new) - v_libres) is distinct from (to_jsonb(old) - v_libres) then
    raise exception 'Un Acuerdo de mentor firmado no se edita. Para cambiar el perfil, se firma un Anexo I nuevo.'
      using errcode = '42501';
  end if;
  if old.contrafirmado_at is not null or old.retirado_at is not null then
    -- Borrar la cuenta de quien contrafirmó vacía su id; el nombre y el correo quedan
    if new.contrafirmante_id is null
       and (to_jsonb(new) - 'contrafirmante_id') = (to_jsonb(old) - 'contrafirmante_id') then
      return new;
    end if;
    raise exception 'Este documento ya está cerrado: su firma no se cambia.' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger mentor_documentos_inmutable
  before update or delete on mentor_documentos
  for each row execute function app.guard_documento_mentor();

alter table mentor_documentos enable row level security;

-- Lleva su documento, su domicilio y su teléfono: él y dirección, nadie más
create policy mentor_documentos_leer on mentor_documentos
  for select to authenticated using (profile_id = auth.uid() or app.is_admin());

-- -----------------------------------------------------------------------------
-- El margen de los que ya estaban
-- -----------------------------------------------------------------------------

create table mentor_margenes (
  profile_id uuid primary key references profiles(id) on delete cascade,
  /** Nulo: todavía no hay texto que firmar, así que no corre */
  hasta timestamptz,
  created_at timestamptz not null default now()
);

comment on table mentor_margenes is
  'Mentores con compañías de antes del Acuerdo en la plataforma. Conservan el acceso hasta esa fecha, o hasta que firmen las dos partes.';

alter table mentor_margenes enable row level security;
create policy mentor_margenes_leer on mentor_margenes
  for select to authenticated using (profile_id = auth.uid() or app.is_admin());

insert into mentor_margenes (profile_id)
select distinct p.id
from profiles p
join company_members m on m.profile_id = p.id
join companies c on c.id = m.company_id
where p.role = 'mentor' and p.is_active and c.archived_at is null and c.cierre is null
on conflict do nothing;

-- -----------------------------------------------------------------------------
-- Las preguntas
-- -----------------------------------------------------------------------------

/** Con el Acuerdo firmado por las dos partes. A quien es de IWL o de Niage no se le pide */
create or replace function app.mentor_con_acuerdo(p_profile uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from profiles where id = p_profile and role in ('admin_iwl', 'equipo_iwl', 'revisor_niage')
  ) or exists (
    select 1 from mentor_documentos
    where profile_id = p_profile and tipo = 'acuerdo' and contrafirmado_at is not null
  )
$$;

/** Quien mira es mentor y le falta el Acuerdo, sin margen: no ve nada de nadie */
create or replace function app.mentor_sin_acuerdo()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(app.actor_role() = 'mentor', false)
    and not app.mentor_con_acuerdo(auth.uid())
    and not exists (
      select 1 from mentor_margenes
      where profile_id = auth.uid() and (hasta is null or hasta > now())
    )
$$;

-- -----------------------------------------------------------------------------
-- La puerta: las funciones de las que cuelga todo el acceso de un mentor
--
-- Son las mismas de antes con una condición más. Las que no están aquí
-- —`can_write_company`, `puede_ver_expediente`, `lleva_el_acta`…— preguntan
-- a estas, así que la heredan.
-- -----------------------------------------------------------------------------

create or replace function app.can_read_company(target_company uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    -- Cerrada: solo dirección, y en el Histórico
    when app.compania_cerrada(target_company) then app.is_admin()
    else app.is_iwl() or (
      exists (
        select 1 from company_members
        where company_id = target_company and profile_id = auth.uid()
      )
      and not exists (
        select 1 from companies
        where id = target_company and archived_at is not null
      )
      and not app.mentor_sin_acuerdo()
    )
  end
$$;

create or replace function app.coordina_company(target_company uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select not app.compania_cerrada(target_company) and (
    app.is_iwl() or (
      exists (
        select 1 from company_members
        where company_id = target_company
          and profile_id = auth.uid()
          and member_role = 'mentor_principal'
      )
      and not app.mentor_sin_acuerdo()
    )
  )
$$;

create or replace function app.acompana_company(p_company uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select app.coordina_company(p_company) or (
    exists (
      select 1 from company_members
      where company_id = p_company and profile_id = auth.uid()
        and member_role in ('mentor_secundario', 'mentor', 'revisor_niage', 'responsable_iwl')
    )
    and not app.mentor_sin_acuerdo()
  )
$$;

create or replace function app.es_mentor_de(p_company uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from company_members
    where company_id = p_company and profile_id = auth.uid()
      and member_role in ('mentor_principal', 'mentor_secundario')
  ) and not app.mentor_sin_acuerdo()
$$;

create or replace function app.valida_hito(p_company uuid, p_revisor uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select app.coordina_company(p_company)
    or (
      p_revisor is not null
      and p_revisor = auth.uid()
      and exists (
        select 1 from company_members
        where company_id = p_company
          and profile_id = auth.uid()
          and member_role in ('mentor_secundario', 'revisor_niage', 'mentor')
      )
      and not app.mentor_sin_acuerdo()
    )
$$;

create or replace function app.member_roles(target_company uuid)
returns company_member_role[]
language sql
stable
security definer
set search_path = public
as $$
  select case when app.mentor_sin_acuerdo() then '{}'::company_member_role[] else (
    select coalesce(array_agg(member_role), '{}')
    from company_members
    where company_id = target_company and profile_id = auth.uid()
  ) end
$$;

/*
 * `cohorts_select_member` y `profiles_select_shared_company` leen
 * `company_members`, y desde una política manda el RLS de esa tabla, que ya
 * pregunta a `can_read_company`: sin Acuerdo no hay filas que casar. Se
 * quedan como estaban, y la prueba entra como un mentor sin Acuerdo.
 */

create or replace function public.reabrir_hito(p_hito uuid, p_motivo text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  m milestones;
  v_cierre text;
begin
  select * into m from milestones where id = p_hito;
  if m.id is null then
    raise exception 'Ese hito ya no está. Vuelve a cargar la página.' using errcode = 'P0001';
  end if;
  if not (
    app.is_admin()
    or (
      exists (
        select 1 from company_members
        where company_id = m.company_id and profile_id = auth.uid() and member_role = 'mentor_principal'
      )
      and not app.mentor_sin_acuerdo()
    )
  ) then
    raise exception 'Reabrir un hito es del mentor de la compañía o de dirección.' using errcode = '42501';
  end if;
  if m.status <> 'cumplido' then
    raise exception 'Solo se reabre un hito cumplido. Vuelve a cargar la página.' using errcode = 'P0001';
  end if;
  if length(trim(coalesce(p_motivo, ''))) < 10 then
    raise exception 'Escribe por qué se reabre: queda en su historial.' using errcode = 'P0001';
  end if;
  select cierre into v_cierre from companies where id = m.company_id;
  if m.gates_investable and v_cierre = 'graduada' then
    raise exception 'La compañía está graduada y este hito condiciona invertible: reabre antes la compañía, en Administración → Histórico.'
      using errcode = 'P0001';
  end if;

  perform set_config('app.reabriendo_hito', 'on', true);
  update milestones set status = 'pendiente' where id = p_hito;
  perform set_config('app.reabriendo_hito', '', true);

  insert into milestone_reviews (milestone_id, company_id, kind, comment, author_id, author_name)
  values (p_hito, m.company_id, 'reapertura', trim(p_motivo), auth.uid(), app.nombre_de(auth.uid()));

  insert into activity_log (company_id, actor_id, entity, entity_id, action, detail)
  values (m.company_id, auth.uid(), 'milestone', p_hito, 'hito_reabierto',
          jsonb_build_object('titulo', m.title, 'motivo', trim(p_motivo)));
end;
$$;

-- -----------------------------------------------------------------------------
-- No se le puede asignar
--
-- Es de integridad, no de autorización: vale también sin sesión. Cubre los
-- papeles de mentoría, sea cual sea el rol de la cuenta, y a un mentor con
-- cualquier papel.
-- -----------------------------------------------------------------------------

create or replace function app.guard_mentor_asignado()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and new.profile_id = old.profile_id and new.member_role = old.member_role then
    return new;
  end if;
  if (new.member_role in ('mentor', 'mentor_principal', 'mentor_secundario')
      or exists (select 1 from profiles where id = new.profile_id and role = 'mentor'))
     and not app.mentor_con_acuerdo(new.profile_id) then
    raise exception 'A % todavía no se le puede asignar una compañía: falta su Acuerdo de mentor, firmado por las dos partes.',
      coalesce(app.nombre_de(new.profile_id), 'esa persona')
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger company_members_mentor_con_acuerdo
  before insert or update on company_members
  for each row execute function app.guard_mentor_asignado();

-- Ni elegirlo mentor principal en el acta de preselección, que lo asigna al firmarse
create or replace function app.guard_mentor_del_acta()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.mentor_principal_id is null
     or (tg_op = 'UPDATE' and new.mentor_principal_id is not distinct from old.mentor_principal_id) then
    return new;
  end if;
  if not app.mentor_con_acuerdo(new.mentor_principal_id) then
    raise exception '% no puede ser mentor principal todavía: falta su Acuerdo de mentor, firmado por las dos partes.',
      coalesce(app.nombre_de(new.mentor_principal_id), 'Esa persona')
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger comite_actas_mentor_con_acuerdo
  before insert or update on comite_actas
  for each row execute function app.guard_mentor_del_acta();

-- Desde su última definición (20261224110000): solo cambia cómo entra el mentor principal
create or replace function app.crear_compania_en_entrada(p_candidatura uuid, p_actor uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  c candidaturas%rowtype;
  v_company uuid;
  v_org uuid;
  v_mentor uuid;
begin
  select * into c from candidaturas where id = p_candidatura for update;
  if not found or c.company_id is not null then
    return c.company_id;
  end if;

  select id into v_org from organizations where slug = 'iwl';

  insert into companies (
    organization_id, cohort_id, name, slug, sector, one_liner, website,
    entry_state, female_leadership_pct, tramo, created_by, is_demo,
    stage, tech_profile
  ) values (
    v_org, c.cohort_id, c.nombre, app.slug_libre(c.nombre), c.sector, c.one_liner, c.website,
    coalesce(c.estado_verificado, c.estado_declarado), c.liderazgo_femenino_pct,
    'entrada', p_actor, c.is_demo,
    -- Las columnas tienen valor por defecto; en la preselección se dejan sin decidir
    null, null
  )
  returning id into v_company;

  perform app.instanciar_checklist_dd(v_company);
  perform app.instanciar_business_plan(v_company);

  -- La situación, si ya se dijo en la candidatura: el disparador ajusta lo societario
  if c.situacion_societaria is not null then
    update companies
    set situacion_societaria = c.situacion_societaria,
        constitucion_prevista = c.constitucion_prevista,
        forma_juridica = c.forma_juridica,
        denominacion_social = c.denominacion_social,
        cif = c.cif
    where id = v_company;
  end if;

  -- Ella pasa a fundadora: la misma cuenta
  if c.profile_id is not null then
    update profiles set role = 'fundadora' where id = c.profile_id and role = 'candidata';
    insert into company_members (company_id, profile_id, member_role)
    values (v_company, c.profile_id, 'fundadora')
    on conflict do nothing;
  end if;

  /*
   * El mentor principal, el que eligió el comité al preseleccionarla
   * (REVISION, 23 nov): entra con la compañía, porque es quien verifica su
   * lista y prepara la hoja de ruta.
   */
  select a.mentor_principal_id into v_mentor
  from comite_actas a
  where a.candidatura_id = p_candidatura and a.tipo = 'preseleccion' and a.decision = 'preseleccionada'
    and a.cerrada_at is not null and a.mentor_principal_id is not null
  order by a.cerrada_at desc
  limit 1;

  if v_mentor is not null and app.mentor_con_acuerdo(v_mentor) then
    insert into company_members (company_id, profile_id, member_role)
    values (v_company, v_mentor, 'mentor_principal')
    on conflict do nothing;
  elsif v_mentor is not null then
    -- Un acta redactada antes de esta regla: la decisión del comité no se para por esto
    insert into candidatura_eventos (candidatura_id, tipo, ocurrido_on, titulo, detalle, created_by)
    values (
      p_candidatura, 'nota', current_date, 'Falta asignarle su mentor principal',
      coalesce(app.nombre_de(v_mentor), 'La persona elegida') || ' no tiene firmado su Acuerdo de mentor. Cuando lo firmen las dos partes, asígnale la compañía en Personas y accesos.',
      p_actor
    );
  end if;

  update candidaturas set company_id = v_company, estado = 'preseleccionada' where id = p_candidatura;

  insert into activity_log (company_id, actor_id, entity, entity_id, action, detail)
  values (
    v_company, p_actor, 'companies', v_company, 'alta',
    jsonb_build_object('tramo', 'entrada', 'estadio', coalesce(c.estado_verificado, c.estado_declarado), 'candidatura', p_candidatura)
  );

  insert into candidatura_eventos (candidatura_id, tipo, ocurrido_on, titulo, detalle, created_by)
  values (
    p_candidatura, 'nota', current_date, 'Preseleccionada: empieza su due diligence',
    'Estadio: ' || coalesce(app.nombre_estadio(coalesce(c.estado_verificado, c.estado_declarado)), 'sin decir') || '.',
    p_actor
  );

  return v_company;
end;
$$;

-- Los que se pueden asignar, para los desplegables. Solo dice quiénes, no qué firmaron
create or replace function public.mentores_con_acuerdo()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select distinct profile_id from mentor_documentos
  where tipo = 'acuerdo' and contrafirmado_at is not null
    and (auth.uid() is null or app.is_iwl())
$$;
revoke execute on function public.mentores_con_acuerdo() from public, anon;
grant execute on function public.mentores_con_acuerdo() to authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Los avisos y los correos
-- -----------------------------------------------------------------------------

alter table avisos add column mentor_documento_id uuid references mentor_documentos(id) on delete cascade;

do $$
declare
  v_def text;
begin
  -- Se añade a la lista que haya, para no perder ninguno por copiar una vieja
  select pg_get_constraintdef(oid) into v_def from pg_constraint
  where conrelid = 'public.avisos'::regclass and conname = 'avisos_tipo_check';
  execute 'alter table avisos drop constraint avisos_tipo_check';
  execute 'alter table avisos add constraint avisos_tipo_check '
    || replace(v_def, 'ARRAY[', 'ARRAY[''mentor_por_contrafirmar''::text, ''mentores_sin_acuerdo''::text, ');

  select pg_get_constraintdef(oid) into v_def from pg_constraint
  where conrelid = 'public.correos'::regclass and conname = 'correos_evento_check';
  execute 'alter table correos drop constraint correos_evento_check';
  execute 'alter table correos add constraint correos_evento_check '
    || replace(v_def, 'ARRAY[', 'ARRAY[''acceso_mentor''::text, ''mentor_firmado''::text, ');
end;
$$;

/** El aviso de los que ya estaban se cierra cuando no queda ninguno por firmar */
create or replace function app.cerrar_aviso_margen()
returns void
language sql
security definer
set search_path = public
as $$
  update avisos set cerrado_at = now(), cerrado_por = auth.uid()
  where tipo = 'mentores_sin_acuerdo' and cerrado_at is null
    and not exists (
      select 1 from mentor_margenes g
      join profiles p on p.id = g.profile_id and p.role = 'mentor' and p.is_active
      where not app.mentor_con_acuerdo(g.profile_id)
    )
$$;

/*
 * Con el primer texto que se puede firmar empieza la semana, y no antes: al
 * desplegar no hay plantilla en producción, y un plazo que corre sin que se
 * pueda firmar sería cortarles el acceso de golpe con otro nombre.
 */
create or replace function app.abrir_margen_mentores()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if app.problema_plantilla_mentor(new.texto) is not null then return new; end if;
  update mentor_margenes g set hasta = now() + interval '7 days'
  where g.hasta is null and not app.mentor_con_acuerdo(g.profile_id);
  if found then
    insert into avisos (tipo, profile_id) values ('mentores_sin_acuerdo', auth.uid());
  end if;
  return new;
end;
$$;

create trigger mentor_plantillas_margen
  after insert on mentor_plantillas
  for each row execute function app.abrir_margen_mentores();

-- Archivado o con otro rol, ya no hay nada que contrafirmarle ni que esperar
create or replace function app.avisos_de_mentor_que_se_va()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update avisos set cerrado_at = now(), cerrado_por = auth.uid()
  where tipo = 'mentor_por_contrafirmar' and profile_id = new.id and cerrado_at is null;
  perform app.cerrar_aviso_margen();
  return new;
end;
$$;

create trigger profiles_mentor_que_se_va
  after update of role, is_active on profiles
  for each row
  when (old.role = 'mentor' and old.is_active and (new.role <> 'mentor' or not new.is_active))
  execute function app.avisos_de_mentor_que_se_va();

-- -----------------------------------------------------------------------------
-- Firmar y contrafirmar
--
-- Solo con la clave de servicio, como el NDA y las actas: la IP y el
-- navegador los conoce el servidor, y con la sesión cada cual podría
-- escribirse los suyos. La acción mira la sesión antes de llamar.
-- -----------------------------------------------------------------------------

-- Quién contrafirma por IWL: se elige en Programa. Vacío, nadie
insert into platform_settings (key, value, description)
values ('mentor_contrafirmante', '{}'::jsonb,
        'Quién contrafirma los Acuerdos de mentor por IWL: profile_id, nombre y cargo, como salen en el texto')
on conflict (key) do nothing;

create or replace function public.firmar_documento_mentor(
  p_profile uuid,
  p_tipo text,
  p_plantilla uuid,
  p_texto text,
  p_datos jsonb,
  p_nombre text,
  p_apellidos text,
  p_ip text,
  p_ua text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  p profiles%rowtype;
  v_plantilla mentor_plantillas%rowtype;
  v_vigente mentor_documentos%rowtype;
  v_id uuid;
  v_retirados uuid[];
begin
  select * into p from profiles where id = p_profile for update;
  if not found or p.role <> 'mentor' or not p.is_active then
    raise exception 'El Acuerdo de mentor lo firma un mentor con su cuenta.' using errcode = '42501';
  end if;

  select * into v_vigente from mentor_documentos
  where profile_id = p_profile and tipo = 'acuerdo' and contrafirmado_at is not null
  order by contrafirmado_at desc limit 1;

  if p_tipo = 'acuerdo' then
    if v_vigente.id is not null then
      raise exception 'Tu Acuerdo ya está firmado por las dos partes. Para cambiar tu perfil, firma un Anexo I nuevo.' using errcode = 'P0001';
    end if;
    select * into v_plantilla from mentor_plantillas order by version desc limit 1;
    if v_plantilla.id is distinct from p_plantilla then
      raise exception 'El Acuerdo ha cambiado mientras lo leías. Vuelve a cargar la página y lee la versión nueva.' using errcode = 'P0001';
    end if;
  elsif p_tipo = 'anexo_i' then
    if v_vigente.id is null then
      raise exception 'Primero va el Acuerdo: el Anexo I se sustituye cuando ya está firmado por las dos partes.' using errcode = 'P0001';
    end if;
    -- El Anexo es parte de su Acuerdo: sale de la misma versión que firmó
    if v_vigente.plantilla_id is distinct from p_plantilla then
      raise exception 'Ese Anexo I no es el de tu Acuerdo. Vuelve a cargar la página.' using errcode = 'P0001';
    end if;
    select * into v_plantilla from mentor_plantillas where id = p_plantilla;
  else
    raise exception 'Ese documento no existe.' using errcode = 'P0001';
  end if;

  if app.problema_plantilla_mentor(v_plantilla.texto) is not null then
    raise exception 'El Acuerdo todavía no está preparado. Escribe a tu contacto en IWL.' using errcode = 'P0001';
  end if;
  if p_texto ~ '\{\{[^{}]*\}\}' then
    raise exception 'Al documento le falta algún dato. Vuelve a cargar la página.' using errcode = 'P0001';
  end if;
  if length(trim(coalesce(p_nombre, ''))) = 0 or length(trim(coalesce(p_apellidos, ''))) = 0
     or length(trim(coalesce(p_datos ->> 'documento', ''))) = 0 then
    raise exception 'Para firmar hacen falta tu nombre, tus apellidos y tu documento.' using errcode = 'P0001';
  end if;

  -- Si había uno sin contrafirmar, este lo sustituye; queda en el historial
  with r as (
    update mentor_documentos set retirado_at = now()
    where profile_id = p_profile and tipo = p_tipo and contrafirmado_at is null and retirado_at is null
    returning id
  )
  select array_agg(id) into v_retirados from r;
  update avisos set cerrado_at = now(), cerrado_por = p_profile
  where mentor_documento_id = any (v_retirados) and cerrado_at is null;

  insert into mentor_documentos (
    profile_id, tipo, numero, plantilla_id, plantilla_version, datos, texto, texto_hash,
    firmante_nombre, firmante_documento, firmante_correo, firmado_ip, firmado_ua
  ) values (
    p_profile, p_tipo, 0, v_plantilla.id, v_plantilla.version, p_datos, p_texto, '',
    trim(p_nombre) || ' ' || trim(p_apellidos), trim(p_datos ->> 'documento'), p.email, p_ip, p_ua
  ) returning id into v_id;

  -- Como en su documento: con ellos sale en toda la plataforma
  update profiles set full_name = trim(p_nombre), last_name = trim(p_apellidos) where id = p_profile;

  insert into avisos (tipo, profile_id, mentor_documento_id)
  values ('mentor_por_contrafirmar', p_profile, v_id);

  insert into activity_log (actor_id, entity, entity_id, action, detail)
  values (p_profile, 'mentor_documentos', v_id, 'mentor_documento_firmado',
          jsonb_build_object('tipo', p_tipo, 'version', v_plantilla.version));
  return v_id;
end;
$$;

create or replace function public.contrafirmar_documento_mentor(
  p_documento uuid,
  p_profile uuid,
  p_ip text,
  p_ua text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  d mentor_documentos%rowtype;
  v_quien jsonb;
begin
  select value into v_quien from platform_settings where key = 'mentor_contrafirmante';
  if coalesce(v_quien ->> 'profile_id', '') <> p_profile::text
     or not exists (select 1 from profiles where id = p_profile and role = 'admin_iwl' and is_active) then
    raise exception 'El Acuerdo de mentor lo contrafirma quien firma por IWL, desde su propia cuenta. Se elige en Administración → Programa.'
      using errcode = '42501';
  end if;

  select * into d from mentor_documentos where id = p_documento for update;
  if not found then
    raise exception 'Ese documento ya no está. Vuelve a cargar la página.' using errcode = 'P0001';
  end if;
  if d.retirado_at is not null then
    raise exception 'El mentor corrigió sus datos y firmó otro. Vuelve a cargar la página: el que vale es el nuevo.' using errcode = 'P0001';
  end if;
  if d.contrafirmado_at is not null then
    raise exception 'Este documento ya está contrafirmado.' using errcode = 'P0001';
  end if;

  update mentor_documentos
  set contrafirmado_at = now(),
      contrafirmante_id = p_profile,
      contrafirmante_nombre = v_quien ->> 'nombre',
      contrafirmante_cargo = v_quien ->> 'cargo',
      contrafirmante_correo = (select email from profiles where id = p_profile),
      contrafirmado_ip = p_ip,
      contrafirmado_ua = p_ua
  where id = p_documento;

  update avisos set cerrado_at = now(), cerrado_por = p_profile
  where mentor_documento_id = p_documento and cerrado_at is null;
  perform app.cerrar_aviso_margen();

  insert into activity_log (actor_id, entity, entity_id, action, detail)
  values (p_profile, 'mentor_documentos', p_documento, 'mentor_documento_contrafirmado',
          jsonb_build_object('tipo', d.tipo, 'mentor', d.profile_id));
end;
$$;

revoke execute on function public.firmar_documento_mentor(uuid, text, uuid, text, jsonb, text, text, text, text) from public, anon, authenticated;
grant execute on function public.firmar_documento_mentor(uuid, text, uuid, text, jsonb, text, text, text, text) to service_role;
revoke execute on function public.contrafirmar_documento_mentor(uuid, uuid, text, text) from public, anon, authenticated;
grant execute on function public.contrafirmar_documento_mentor(uuid, uuid, text, text) to service_role;

-- -----------------------------------------------------------------------------
-- Una persona con un Acuerdo firmado no se borra: se archiva
-- -----------------------------------------------------------------------------

create or replace function app.persona_tiene_actividad(target_profile uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    exists (select 1 from contribution_hours where profile_id = target_profile)
    or exists (select 1 from progress_entries where author_id = target_profile)
    or exists (select 1 from tasks where owner_id = target_profile)
    or exists (select 1 from tech_assessments where reviewer_id = target_profile)
    or exists (select 1 from documents where created_by = target_profile)
    or exists (select 1 from milestones where confirmed_by = target_profile)
    or exists (select 1 from mentor_documentos where profile_id = target_profile)
$$;

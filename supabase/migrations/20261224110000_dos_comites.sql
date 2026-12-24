-- =============================================================================
-- Dos comités, y la preseleccionada no es compañía hasta que firma
--
-- El proceso (REVISION, 23 dic; plan aprobado el 24 dic):
--
--   Presentada → En revisión → Reunión → Comité de preselección →
--   Preseleccionada (due diligence) → Comité de selección → Propuesta de
--   Acuerdo → Seleccionada. Descartada, aparte, con el paso en que se cayó.
--
-- Lo que hace esta migración:
--
--   · `entrada` pasa a `preseleccionada`. Es el mismo sitio con otro nombre:
--     la compañía ya existe (la hoja de ruta y el due diligence la
--     necesitan), pero no está en la cartera hasta que firma.
--   · El acta de comité tiene tipo: `preseleccion` (lo de siempre) o
--     `seleccion`, con «entra» o «no entra». El comité de selección pide lo
--     obligatorio validado; si falta algo, solo lo convoca dirección, con
--     el número que faltaba y el motivo en el acta.
--   · El acta de selección firmada con «entra» sustituye a la decisión de
--     incorporación, que se borra: estaba vacía en producción (REVISION,
--     24 dic, punto 6).
--   · «Descartar» desde la preselección: solo dirección, con motivo y
--     mensaje. Archiva la compañía, con lo que ella pierde el acceso, y
--     conserva la descarga de su NDA.
--   · La mentora abre todo lo que adjuntó la candidata, no solo la prueba
--     (punto 2). Lo que genera la plataforma —NDA, actas— y lo societario
--     siguen fuera de su alcance.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. `entrada` pasa a `preseleccionada`
--
-- Sin el disparador que apunta cada cambio de paso en «Qué ha pasado»: no
-- es un paso nuevo, es el mismo con su nombre, y en la historia de cada una
-- saldría un movimiento que nadie hizo.
--
-- La de producción que ya estaba en «Preseleccionada» con compañía se queda
-- donde está: con el modelo nuevo, ese es su sitio (REVISION, 24 dic).
-- -----------------------------------------------------------------------------

alter table candidaturas disable trigger candidatura_cambio_de_estado;
update candidaturas set estado = 'preseleccionada' where estado = 'entrada';
update candidaturas set descartada_desde = 'preseleccionada' where descartada_desde = 'entrada';
alter table candidaturas enable trigger candidatura_cambio_de_estado;

-- El mensaje para ella al descartarla desde la preselección: se redacta al
-- descartar y sale con «Enviar el mensaje», como el de un acta
alter table candidaturas add column if not exists descartada_mensaje text;

comment on column candidaturas.descartada_mensaje is
  'El mensaje para ella al descartarla desde la preselección, en la voz de IWL. Se envía a mano, una vez.';

-- -----------------------------------------------------------------------------
-- 2. El acta, con su tipo
-- -----------------------------------------------------------------------------

alter table comite_actas
  add column if not exists tipo text not null default 'preseleccion',
  add column if not exists faltaban int,
  add column if not exists advertencia_motivo text;

comment on column comite_actas.tipo is
  '«preseleccion»: preseleccionada, descartada o aplazada. «seleccion»: entra o no entra, con el due diligence de la preseleccionada.';
comment on column comite_actas.faltaban is
  'Solo en selección: cuántos obligatorios faltaban por validar al convocarlo. Lo pone la base, no quien redacta.';
comment on column comite_actas.advertencia_motivo is
  'Por qué se celebra el comité de selección con obligatorios sin validar. Obligatorio si faltaba alguno.';

alter table comite_actas drop constraint if exists comite_actas_tipo_check;
alter table comite_actas add constraint comite_actas_tipo_check
  check (tipo in ('preseleccion', 'seleccion'));

alter table comite_actas drop constraint if exists comite_actas_decision_check;
alter table comite_actas add constraint comite_actas_decision_check check (
  (tipo = 'preseleccion' and decision in ('preseleccionada', 'descartada', 'aplazada'))
  or (tipo = 'seleccion' and decision in ('entra', 'no_entra'))
);

alter table comite_actas drop constraint if exists descartada_con_motivo;
alter table comite_actas add constraint descartada_con_motivo
  check (decision not in ('descartada', 'no_entra') or length(trim(coalesce(motivo, ''))) > 0);

alter table comite_actas drop constraint if exists advertencia_con_motivo;
alter table comite_actas add constraint advertencia_con_motivo
  check (coalesce(faltaban, 0) = 0 or length(trim(coalesce(advertencia_motivo, ''))) > 0);

alter table comite_actas drop constraint if exists advertencia_solo_en_seleccion;
alter table comite_actas add constraint advertencia_solo_en_seleccion
  check (tipo = 'seleccion' or (faltaban is null and advertencia_motivo is null));

-- -----------------------------------------------------------------------------
-- 3. Lo que falta para el comité de selección
--
-- En idea, el diagnóstico: los hitos fundamentales del tramo 1, cada uno
-- contestado, y los «ya lo tenemos» verificados. Un «todavía no» es una
-- respuesta: dice dónde empieza su hoja de ruta. En los demás estadios, lo
-- obligatorio del due diligence, validado o que no aplique: la misma regla
-- que pedía el Acuerdo.
--
-- Security definer porque se pregunta desde el disparador del acta, con la
-- sesión de quien la redacta, y la respuesta no puede depender de lo que
-- esa persona vea.
-- -----------------------------------------------------------------------------

create or replace function app.pendientes_seleccion(p_company uuid)
returns int
language sql
stable
security definer
set search_path = public
as $$
  select case
    when co.entry_state = 'idea' then (
      select count(*)::int
      from roadmap_template_milestones m
      join roadmap_template_stages s on s.id = m.template_stage_id
      join roadmap_templates t on t.id = s.template_id
      where t.code = 'hoja_iwl' and m.fundamental and m.retired_at is null and s.tramo = 1
        and not exists (
          select 1 from entry_checks e
          where e.company_id = co.id and e.template_milestone_id = m.id
            and (e.answer = 'no' or e.verification = 'verificado')
        )
    )
    else (
      select count(*)::int from dd_items
      where company_id = co.id and is_required and status not in ('validado', 'no_aplica')
    )
  end
  from companies co
  where co.id = p_company
$$;

revoke all on function app.pendientes_seleccion(uuid) from public, anon;
grant execute on function app.pendientes_seleccion(uuid) to authenticated;

-- La pantalla lo pregunta antes de abrir el formulario: es el mismo número
-- que pondrá la base en el acta
create or replace function public.pendientes_seleccion(p_company uuid)
returns int
language sql
stable
security definer
set search_path = public
as $$
  select case when app.is_iwl() then app.pendientes_seleccion(p_company) end
$$;

revoke all on function public.pendientes_seleccion(uuid) from public, anon;
grant execute on function public.pendientes_seleccion(uuid) to authenticated;

-- El acta de selección firmada con «entra»: lo que antes era la decisión «sí»
create or replace function app.seleccion_entra(p_company uuid)
returns comite_actas
language sql
stable
security definer
set search_path = public
as $$
  select a.*
  from comite_actas a
  join candidaturas k on k.id = a.candidatura_id
  where k.company_id = p_company
    and a.tipo = 'seleccion' and a.decision = 'entra' and a.cerrada_at is not null
  order by a.cerrada_at desc
  limit 1
$$;

revoke all on function app.seleccion_entra(uuid) from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 4. Redactar un acta de selección
--
-- Lo que falta lo cuenta la base al redactarla, no quien la redacta: es lo
-- que el acta dirá que faltaba. Solo al crearla: desde ahí el acta es lo que
-- se convocó, aunque mientras se firma se valide algo más.
--
-- Guardián de autorización: sin sesión (la semilla, una prueba con la clave
-- de servicio) no se exige dirección. Lo de integridad —que sea de una
-- preseleccionada, que lleve motivo— vale siempre.
-- -----------------------------------------------------------------------------

create or replace function app.preparar_acta()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_estado estado_candidatura;
  v_company uuid;
begin
  if tg_op = 'UPDATE' then
    if new.tipo is distinct from old.tipo or new.faltaban is distinct from old.faltaban then
      raise exception 'El tipo de un acta y lo que faltaba al convocarla no se cambian.' using errcode = '42501';
    end if;
    return new;
  end if;

  if new.tipo = 'preseleccion' then
    return new;
  end if;

  select estado, company_id into v_estado, v_company from candidaturas where id = new.candidatura_id;
  if v_company is null or v_estado not in ('preseleccionada', 'comite_seleccion') then
    raise exception 'El comité de selección es para una preseleccionada, con su due diligence.' using errcode = 'P0001';
  end if;

  new.estadio := null;
  new.estadio_propuesto := null;
  new.estadio_motivo := null;
  new.mentor_principal_id := null;
  new.revision_on := null;
  new.puede_volver := null;
  new.faltaban := app.pendientes_seleccion(v_company);
  new.advertencia_motivo := nullif(trim(coalesce(new.advertencia_motivo, '')), '');

  if new.faltaban > 0 then
    if auth.uid() is not null and not app.is_admin() then
      raise exception 'Faltan % sin validar. Con el due diligence sin completar, el comité de selección lo convoca dirección.',
        new.faltaban using errcode = '42501';
    end if;
    if new.advertencia_motivo is null then
      raise exception 'Faltan % sin validar: escribe por qué se celebra igual. Queda en el acta.',
        new.faltaban using errcode = 'P0001';
    end if;
  else
    new.advertencia_motivo := null;
  end if;
  return new;
end;
$$;

drop trigger if exists comite_actas_preparar on comite_actas;
create trigger comite_actas_preparar
  before insert or update on comite_actas
  for each row execute function app.preparar_acta();

-- Convocado, la candidatura está en el comité de selección; si se borra el
-- borrador y no queda otro, vuelve a preseleccionada
create or replace function app.paso_del_acta_de_seleccion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' and new.tipo = 'seleccion' then
    update candidaturas set estado = 'comite_seleccion'
    where id = new.candidatura_id and estado = 'preseleccionada';
    return new;
  end if;

  if tg_op = 'DELETE' and old.tipo = 'seleccion' and old.cerrada_at is null
     and not exists (
       select 1 from comite_actas
       where candidatura_id = old.candidatura_id and tipo = 'seleccion' and cerrada_at is null and id <> old.id
     ) then
    update candidaturas set estado = 'preseleccionada'
    where id = old.candidatura_id and estado = 'comite_seleccion';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

drop trigger if exists comite_actas_paso on comite_actas;
create trigger comite_actas_paso
  after insert or delete on comite_actas
  for each row execute function app.paso_del_acta_de_seleccion();

/*
 * Redefinición de `20261123110000_mentor_desde_la_preseleccion.sql`: lo que
 * se congela desde la primera firma incluye el tipo, lo que faltaba y su
 * motivo.
 */
create or replace function app.guard_acta_firmada()
returns trigger
language plpgsql
as $$
begin
  -- Se borra la candidatura entera: el acta se va con ella
  if tg_op = 'DELETE' and pg_trigger_depth() > 1 then return old; end if;

  if exists (select 1 from comite_firmas where acta_id = old.id and firmado_at is not null) then
    if tg_op = 'DELETE' then
      raise exception 'Un acta que alguien ha firmado no se borra.' using errcode = '42501';
    end if;
    if (new.fecha, new.resumen, new.decision, new.estadio, new.estadio_propuesto, new.estadio_motivo, new.mentor_principal_id,
        new.motivo, new.revision_on, new.puede_volver, new.mensaje, new.tipo, new.faltaban, new.advertencia_motivo)
       is distinct from
       (old.fecha, old.resumen, old.decision, old.estadio, old.estadio_propuesto, old.estadio_motivo, old.mentor_principal_id,
        old.motivo, old.revision_on, old.puede_volver, old.mensaje, old.tipo, old.faltaban, old.advertencia_motivo) then
      raise exception 'Un acta que alguien ha firmado no se edita. Redacta otra.' using errcode = '42501';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

-- -----------------------------------------------------------------------------
-- 5. Descartar desde la preselección
--
-- Lo hace igual el acta de selección con «no entra» que el botón
-- «Descartar» de dirección. En un disparador de la candidatura y no en cada
-- camino: cualquier forma de descartar una candidatura con compañía en
-- preselección archiva la compañía, y reabrirla la desarchiva. Así no puede
-- quedar una descartada con la compañía abierta, que seguiría en las listas
-- y con ella dentro.
-- -----------------------------------------------------------------------------

create or replace function app.guard_descarte_preseleccionada()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.estado is not distinct from old.estado or new.company_id is null then
    return new;
  end if;

  -- Autorización: solo dirección descarta a una preseleccionada
  if new.estado = 'descartada' and old.estado in ('preseleccionada', 'comite_seleccion', 'acuerdo')
     and auth.uid() is not null and not app.is_admin() then
    raise exception 'A una preseleccionada solo la descarta dirección.' using errcode = '42501';
  end if;

  -- Integridad: con compañía no se vuelve a los pasos de antes del comité
  if new.estado in ('borrador', 'presentada', 'en_revision', 'reunion', 'comite', 'nda', 'entrada') then
    raise exception 'Ya está preseleccionada: no vuelve a los pasos de antes del comité.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists candidaturas_guard_descarte on candidaturas;
create trigger candidaturas_guard_descarte
  before update of estado on candidaturas
  for each row execute function app.guard_descarte_preseleccionada();

create or replace function app.tras_descartar_preseleccionada()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.company_id is null or new.estado is not distinct from old.estado then
    return new;
  end if;

  if new.estado = 'descartada' then
    update companies
    set archived_at = now(),
        archived_by = coalesce(new.descartada_por, auth.uid()),
        archive_reason = 'Descartada: ' || coalesce(new.descartada_motivo, '')
    where id = new.company_id and tramo = 'entrada' and archived_at is null;
  elsif old.estado = 'descartada' then
    -- Reabierta: vuelve con su compañía, si la archivó el descarte
    update companies
    set archived_at = null, archived_by = null, archive_reason = null
    where id = new.company_id and tramo = 'entrada' and archive_reason like 'Descartada: %';
  end if;
  return new;
end;
$$;

drop trigger if exists candidaturas_tras_descarte on candidaturas;
create trigger candidaturas_tras_descarte
  after update of estado on candidaturas
  for each row execute function app.tras_descartar_preseleccionada();

create or replace function public.descartar_preseleccionada(p_candidatura uuid, p_motivo text, p_mensaje text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  c candidaturas%rowtype;
begin
  if not app.is_admin() then
    raise exception 'A una preseleccionada solo la descarta dirección.' using errcode = '42501';
  end if;
  if length(trim(coalesce(p_motivo, ''))) = 0 then
    raise exception 'Escribe por qué. Queda en su ficha.' using errcode = 'P0001';
  end if;

  select * into c from candidaturas where id = p_candidatura for update;
  if not found or c.company_id is null or c.estado not in ('preseleccionada', 'comite_seleccion', 'acuerdo') then
    raise exception 'Esto descarta a una preseleccionada, antes de firmar el Acuerdo.' using errcode = 'P0001';
  end if;

  update candidaturas
  set estado = 'descartada',
      descartada_desde = c.estado,
      descartada_motivo = trim(p_motivo),
      descartada_mensaje = nullif(trim(coalesce(p_mensaje, '')), ''),
      descartada_at = now(),
      descartada_por = auth.uid()
  where id = p_candidatura;

  -- Lo que quedaba por firmar del comité ya no se firma
  delete from comite_actas a
  where a.candidatura_id = p_candidatura and a.cerrada_at is null
    and not exists (select 1 from comite_firmas f where f.acta_id = a.id and f.firmado_at is not null);
end;
$$;

revoke all on function public.descartar_preseleccionada(uuid, text, text) from public, anon;
grant execute on function public.descartar_preseleccionada(uuid, text, text) to authenticated;

/*
 * Redefinición de `20261126100000_reabrir_cerradas_y_hitos.sql`: descartada
 * en la preselección, conserva la descarga de su NDA igual que tras el
 * cierre.
 */
create or replace function app.es_mi_nda_tras_cierre(p_ruta text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from companies c
    join company_members m on m.company_id = c.id and m.profile_id = auth.uid() and m.member_role = 'fundadora'
    join candidaturas k on k.company_id = c.id
    join nda_firmas f on f.candidatura_id = k.id
    join candidatura_documentos d on d.id = f.documento_id
    where d.storage_path = p_ruta
      and (c.cierre is not null or (c.archived_at is not null and k.estado = 'descartada'))
  )
$$;

-- -----------------------------------------------------------------------------
-- 6. Firmar el acta: las dos clases
-- -----------------------------------------------------------------------------

/*
 * Redefinición de `20261123110000_mentor_desde_la_preseleccion.sql`.
 *
 * Preselección, como siempre: la compañía nace al firmarse. Selección:
 * «entra» la lleva a la propuesta de Acuerdo; «no entra» la descarta, que
 * archiva la compañía (disparador de arriba).
 */
create or replace function app.firmar_acta(p_acta uuid, p_profile uuid, p_ip text, p_ua text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  a comite_actas%rowtype;
begin
  update comite_firmas
  set firmado_at = now(), firmado_ip = p_ip, firmado_ua = p_ua
  where acta_id = p_acta and profile_id = p_profile and firmado_at is null;
  if not found then
    raise exception 'No estás en este comité, o ya has firmado el acta.' using errcode = '42501';
  end if;

  -- ¿Falta alguien?
  if exists (select 1 from comite_firmas where acta_id = p_acta and firmado_at is null) then
    return false;
  end if;

  update comite_actas set cerrada_at = now() where id = p_acta returning * into a;

  if a.tipo = 'seleccion' then
    if a.decision = 'entra' then
      update candidaturas set estado = 'acuerdo'
      where id = a.candidatura_id and estado in ('preseleccionada', 'comite_seleccion');
    else
      update candidaturas
      set estado = 'descartada', descartada_desde = estado,
          descartada_at = now(), descartada_motivo = a.motivo, descartada_por = p_profile
      where id = a.candidatura_id and estado not in ('firmada', 'descartada');
    end if;

    insert into candidatura_eventos (candidatura_id, tipo, titulo, detalle, created_by)
    values (
      a.candidatura_id, 'comite',
      'Acta del comité de selección firmada · ' || case a.decision when 'entra' then 'entra' else 'no entra' end,
      a.resumen, p_profile
    );
    return true;
  end if;

  -- Preselección
  if a.decision = 'preseleccionada' then
    update candidaturas
    set estado = 'preseleccionada'
    where id = a.candidatura_id
      and estado in ('presentada', 'en_revision', 'reunion', 'comite');
    -- El estadio que confirma o cambia el comité
    update candidaturas set estado_verificado = coalesce(a.estadio, estado_verificado) where id = a.candidatura_id;
    -- Con el NDA aceptado al principio, la preselección crea la compañía
    if exists (select 1 from nda_firmas where candidatura_id = a.candidatura_id) then
      perform app.crear_compania_en_entrada(a.candidatura_id, p_profile);
    end if;
  elsif a.decision = 'descartada' then
    update candidaturas
    set estado = 'descartada', descartada_desde = estado,
        descartada_at = now(), descartada_motivo = a.motivo
    where id = a.candidatura_id and estado not in ('firmada', 'descartada');
  else
    -- Aplazada: se queda en Comité, con su fecha de revisión
    update candidaturas set estado = 'comite'
    where id = a.candidatura_id and estado in ('presentada', 'en_revision', 'reunion');
  end if;

  insert into candidatura_eventos (candidatura_id, tipo, titulo, detalle, created_by)
  values (a.candidatura_id, 'comite', 'Acta del comité de preselección firmada · ' || a.decision, a.resumen, p_profile);

  return true;
end;
$$;

/*
 * Redefinición de `20261123110000_mentor_desde_la_preseleccion.sql`: la
 * candidatura se queda en «preseleccionada», que es su sitio mientras hace
 * el due diligence. Antes pasaba a «entrada».
 */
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
  insert into company_members (company_id, profile_id, member_role)
  select v_company, a.mentor_principal_id, 'mentor_principal'
  from comite_actas a
  where a.candidatura_id = p_candidatura and a.tipo = 'preseleccion' and a.decision = 'preseleccionada'
    and a.cerrada_at is not null and a.mentor_principal_id is not null
  order by a.cerrada_at desc
  limit 1
  on conflict do nothing;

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

revoke all on function app.crear_compania_en_entrada(uuid, uuid) from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 7. El Acuerdo: lo que pedía la decisión lo pide ahora el acta de selección
-- -----------------------------------------------------------------------------

/*
 * Redefinición de `20261110141000_anexo_propuesta_y_acuerdo.sql` (y las que
 * la siguieron): proponer no mueve la candidatura —ya está en la propuesta
 * desde el acta de selección—, solo apunta cuándo se le propuso la primera.
 */
create or replace function app.al_proponer_anexo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'propuesto' and old.status = 'borrador' then
    update candidaturas
    set acuerdo_propuesto_on = coalesce(acuerdo_propuesto_on, current_date)
    where company_id = new.company_id and estado = 'acuerdo';

    insert into activity_log (company_id, actor_id, entity, entity_id, action, detail)
    values (new.company_id, auth.uid(), 'annexes', new.id, 'proponer',
            jsonb_strip_nulls(jsonb_build_object(
              'version', new.version, 'equity', new.equity_pct, 'horas', new.committed_hours,
              'fuera_de_horquilla', nullif(trim(coalesce(new.equity_fuera_motivo, '')), ''))));
  elsif new.status = 'aceptado' then
    insert into activity_log (company_id, actor_id, entity, entity_id, action, detail)
    values (new.company_id, auth.uid(), 'annexes', new.id, 'aceptar', jsonb_build_object('version', new.version));
  elsif new.status = 'borrador' and old.status <> 'borrador' then
    insert into activity_log (company_id, actor_id, entity, entity_id, action, detail)
    values (new.company_id, auth.uid(), 'annexes', new.id, 'volver_a_borrador',
            jsonb_build_object('version', new.version, 'estaba', old.status));
  end if;
  return new;
end;
$$;

/*
 * Redefinición de la última versión de `app.guard_estado_anexo` (leída de la
 * base, no de la primera migración que la define). Solo cambia la primera
 * comprobación: el acta de selección con «entra» en lugar de la decisión.
 */
create or replace function app.guard_estado_anexo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  co companies%rowtype;
  v_horquilla jsonb;
  v_min numeric;
  v_max numeric;
begin
  if new.status is not distinct from old.status then return new; end if;
  select * into co from companies where id = new.company_id;

  if new.status = 'propuesto' and old.status = 'borrador' then
    if co.tramo = 'entrada' and (app.seleccion_entra(new.company_id)).id is null then
      raise exception 'Antes de proponer el Acuerdo, el comité de selección tiene que decir que entra, con el acta firmada.' using errcode = 'P0001';
    end if;
    if not exists (
      select 1 from company_members where company_id = new.company_id and member_role = 'fundadora'
    ) then
      raise exception 'Para proponérselo, ella tiene que tener cuenta en la plataforma: es donde lo lee y lo acepta. Dale acceso primero.'
        using errcode = 'P0001';
    end if;
    if new.duration_months is null or new.committed_hours is null then
      raise exception 'Antes de proponerlo, pon al menos la duración y las horas comprometidas.' using errcode = 'P0001';
    end if;
    if jsonb_array_length(new.firmantes) = 0 then
      raise exception 'Falta decir quién firma el Acuerdo.' using errcode = 'P0001';
    end if;

    -- La horquilla de su estadio, si Luciana la ha fijado
    if co.entry_state is not null and new.equity_pct is not null then
      select value -> co.entry_state::text into v_horquilla from platform_settings where key = 'equity_horquilla';
      v_min := nullif(v_horquilla ->> 'min', '')::numeric;
      v_max := nullif(v_horquilla ->> 'max', '')::numeric;
      if ((v_min is not null and new.equity_pct < v_min) or (v_max is not null and new.equity_pct > v_max))
         and length(trim(coalesce(new.equity_fuera_motivo, ''))) = 0 then
        raise exception 'El equity se sale de la horquilla de %: escribe por qué. Queda en el registro.',
          app.nombre_estadio(co.entry_state)
          using errcode = 'P0001';
      end if;
    end if;

    -- Sin sociedad, el equity se materializa al constituir: el hito, con fecha
    if co.situacion_societaria in ('sin_constituir', 'en_constitucion') then
      if not exists (
        select 1 from milestones
        where company_id = new.company_id and origin = 'societario' and due_date is not null
      ) then
        raise exception 'Sin sociedad, el equity queda comprometido hasta constituirla: pon la fecha prevista del hito «Constituir la sociedad».'
          using errcode = 'P0001';
      end if;
      update milestones set annex_id = new.id
      where company_id = new.company_id and origin = 'societario' and annex_id is null;
    end if;

    new.propuesto_at := now();
    new.propuesto_por := coalesce(auth.uid(), new.propuesto_por);
    new.aceptado_at := null;
    new.aceptado_por := null;
    return new;
  end if;

  if new.status = 'comentado' and old.status in ('propuesto', 'comentado') then
    return new;
  end if;

  if new.status = 'aceptado' and old.status in ('propuesto', 'comentado') then
    if auth.uid() is not null and not exists (
      select 1 from company_members
      where company_id = new.company_id and profile_id = auth.uid() and member_role = 'fundadora'
    ) then
      raise exception 'La propuesta la acepta la fundadora.' using errcode = '42501';
    end if;
    new.aceptado_at := now();
    new.aceptado_por := coalesce(auth.uid(), new.aceptado_por);
    return new;
  end if;

  if new.status = 'borrador' and old.status in ('propuesto', 'comentado', 'aceptado') then
    new.propuesto_at := null;
    new.propuesto_por := null;
    new.aceptado_at := null;
    new.aceptado_por := null;
    return new;
  end if;

  if new.status = 'firmado' and old.status = 'aceptado' then
    return new;
  end if;

  if new.status = 'cerrado' and old.status = 'firmado' then
    return new;
  end if;

  if new.status = 'firmado' then
    raise exception 'Un Anexo se firma cuando ella lo ha aceptado: propónselo primero.' using errcode = 'P0001';
  end if;
  raise exception 'Un Anexo no pasa de «%» a «%».', old.status, new.status using errcode = 'P0001';
end;
$$;

/*
 * Redefinición de la última versión de `app.firmar_acuerdo`.
 *
 * Pide el acta de selección con «entra». La puerta del due diligence se
 * queda como estaba, salvo si el comité se celebró sabiendo que faltaba
 * algo: esa acta es la decisión documentada de seguir sin ello, firmada por
 * el comité, y pedirlo otra vez aquí la dejaría sin efecto.
 */
create or replace function app.firmar_acuerdo(
  p_company uuid,
  p_stage company_stage,
  p_tech_profile company_tech_profile,
  p_roadmap_template uuid default null,
  p_roadmap_start date default null,
  p_firmado_on date default current_date
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  co companies%rowtype;
  a annexes%rowtype;
  s comite_actas%rowtype;
  v_faltan int;
begin
  if not app.is_iwl() then
    raise exception 'Firmar el Acuerdo es del equipo de IWL.' using errcode = '42501';
  end if;

  select * into co from companies where id = p_company for update;
  if not found or co.tramo is distinct from 'entrada' or co.archived_at is not null then
    raise exception 'El Acuerdo se firma con la compañía preseleccionada.' using errcode = 'P0001';
  end if;

  s := app.seleccion_entra(p_company);
  if s.id is null then
    raise exception 'Falta el acta del comité de selección con «entra», firmada.' using errcode = 'P0001';
  end if;

  select * into a from annexes where company_id = p_company order by version desc limit 1 for update;
  if a.id is null or a.status <> 'aceptado' then
    raise exception 'Falta que ella acepte la propuesta de Acuerdo.' using errcode = 'P0001';
  end if;

  if co.situacion_societaria is null then
    raise exception 'Falta la situación societaria.' using errcode = 'P0001';
  end if;
  if co.situacion_societaria = 'constituida'
     and (co.forma_juridica is null or coalesce(co.denominacion_social, '') = '' or coalesce(co.cif, '') = '') then
    raise exception 'Con sociedad constituida hacen falta la forma jurídica, la denominación social y el CIF.'
      using errcode = 'P0001';
  end if;

  -- La puerta del due diligence: en todos los estadios menos idea, que va con diagnóstico
  if co.entry_state is distinct from 'idea' and coalesce(s.faltaban, 0) = 0 then
    select count(*) into v_faltan
    from dd_items
    where company_id = p_company and is_required and status not in ('validado', 'no_aplica');
    if v_faltan > 0 then
      raise exception 'El Acuerdo pide validado lo obligatorio del due diligence. Faltan %.', v_faltan
        using errcode = 'P0001';
    end if;
  end if;

  update companies
  set stage = p_stage,
      tech_profile = p_tech_profile,
      tramo = 'incubacion'
  where id = p_company;

  update annexes set status = 'firmado', signed_on = coalesce(p_firmado_on, current_date) where id = a.id;

  perform app.instanciar_kpis(p_company);
  if p_roadmap_template is not null then
    perform app.instanciar_hoja_de_ruta(p_company, p_roadmap_template, coalesce(p_roadmap_start, current_date), a.id);
  end if;

  update candidaturas
  set estado = 'firmada',
      acuerdo_firmado_on = coalesce(p_firmado_on, current_date),
      equity_pct = a.equity_pct,
      acuerdo_firmantes = a.firmantes
  where company_id = p_company;

  insert into activity_log (company_id, actor_id, entity, entity_id, action, detail)
  values (
    p_company, auth.uid(), 'companies', p_company, 'acuerdo_firmado',
    jsonb_build_object('anexo', a.id, 'estadio', co.entry_state, 'etapa', p_stage, 'firmantes', a.firmantes,
                       'acta_seleccion', s.id)
  );
end;
$$;

-- -----------------------------------------------------------------------------
-- 8. Fuera la decisión de incorporación
--
-- En producción no tiene ninguna fila (REVISION, 24 dic). Con ella se van
-- sus disparadores y sus tipos. Lo que dejó en `activity_log` se queda:
-- es historia, en texto.
-- -----------------------------------------------------------------------------

drop table if exists decisiones_incorporacion;
drop function if exists app.al_decidir_incorporacion();
drop function if exists app.tras_decidir_incorporacion();
drop function if exists app.guard_decision_incorporacion();
drop type if exists decision_incorporacion;
drop type if exists base_incorporacion;

-- -----------------------------------------------------------------------------
-- 9. Lo que ve ella: los pasos nuevos cuentan como «avanzando»
-- -----------------------------------------------------------------------------

create or replace function app.momento_candidata(e estado_candidatura)
returns text
language sql
immutable
as $$
  select case e
    when 'borrador'         then 'recibida'
    when 'presentada'       then 'recibida'
    when 'en_revision'      then 'en_estudio'
    when 'reunion'          then 'en_estudio'
    when 'comite'           then 'en_estudio'
    when 'preseleccionada'  then 'avanzando'
    when 'comite_seleccion' then 'avanzando'
    when 'nda'              then 'avanzando'
    when 'entrada'          then 'avanzando'
    when 'acuerdo'          then 'avanzando'
    when 'firmada'          then 'dentro'
    when 'descartada'       then 'cerrada'
  end
$$;

/*
 * Redefinición de `20261110170000_nda_personalizado.sql`. El NDA se mira
 * mientras no haya compañía: en «NDA enviado» y en una preseleccionada
 * del proceso anterior, que todavía no lo ha firmado. Con compañía el NDA
 * ya está firmado y no hay nada que mirar.
 *
 * Con compañía, entra como su fundadora. Antes se quedaba en «candidata»
 * sin ser de la compañía: desde que el NDA va al principio, la compañía
 * nace sin cuenta, y la que recibía acceso después entraba sin poder hacer
 * su due diligence.
 */
create or replace function app.dar_acceso_candidatura(p_candidatura uuid, p_profile uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_estado estado_candidatura;
  v_problema text;
  v_company uuid;
begin
  if auth.uid() is not null and not app.is_iwl() then
    raise exception 'Dar acceso a una candidata es del equipo de IWL.'
      using errcode = '42501';
  end if;

  select estado, company_id into v_estado, v_company from candidaturas where id = p_candidatura;
  if v_estado in ('preseleccionada', 'nda') and v_company is null then
    v_problema := app.nda_no_enviable(p_candidatura);
    if v_problema is not null then
      raise exception '%', v_problema using errcode = 'P0001';
    end if;
  end if;

  update candidaturas
  set profile_id = p_profile,
      token_anulado_at = now()
  where id = p_candidatura
  returning company_id into v_company;

  if v_company is not null then
    update profiles set role = 'fundadora' where id = p_profile;
    insert into company_members (company_id, profile_id, member_role)
    values (v_company, p_profile, 'fundadora')
    on conflict do nothing;
  else
    update profiles set role = 'candidata' where id = p_profile;
  end if;
end;
$$;

-- -----------------------------------------------------------------------------
-- 10. La mentora abre todo lo que adjuntó la candidata
--
-- REVISION, 24 dic, punto 2: prueba, deck, business plan y otros, desde que
-- es su mentora. Lo que adjuntó ella es lo que tiene `tipo`; lo que genera
-- la plataforma (NDA, actas) y lo que se le pidió en el proceso anterior
-- (la due diligence societaria, por `peticion_id`) no lo lleva, y sigue
-- fuera de su alcance.
-- -----------------------------------------------------------------------------

alter table candidatura_documentos add column if not exists tipo text;

alter table candidatura_documentos drop constraint if exists candidatura_documentos_tipo_check;
alter table candidatura_documentos add constraint candidatura_documentos_tipo_check
  check (tipo is null or tipo in ('prueba', 'deck', 'business_plan', 'otro'));

comment on column candidatura_documentos.tipo is
  'Para qué es lo que adjuntó la candidata. Vacío en lo que genera la plataforma (NDA, actas) y en lo que se le pidió en el proceso anterior.';

-- Lo que ya había: la regla de «Lo que ha adjuntado» (sin autor, o subido
-- con su cuenta), sin lo generado ni lo pedido
update candidatura_documentos d
set tipo = case when exists (select 1 from candidaturas c where c.prueba_documento_id = d.id) then 'prueba' else 'otro' end
where d.tipo is null
  and d.peticion_id is null
  and not exists (select 1 from nda_firmas f where f.documento_id = d.id)
  and not exists (select 1 from comite_actas a where a.documento_id = d.id)
  and (d.created_by is null or d.created_by = (select c.profile_id from candidaturas c where c.id = d.candidatura_id));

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
            or (app.es_mentor_de(c.company_id) and d.tipo is not null)
          )
        )
      )
  )
$$;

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
      select 1 from candidatura_documentos d
      where d.candidatura_id = v_candidatura and d.storage_path = p_ruta and d.tipo is not null
    );
  end if;

  return false;
end;
$$;

-- -----------------------------------------------------------------------------
-- 12. Firmar sin compañía, solo lo del proceso anterior
--
-- Redefinición de la última versión de `app.firmar_candidatura`. Firmaba
-- desde cualquier paso, sin comité: servía para las dadas de alta a mano,
-- que ya no existen (REVISION, 24 dic, punto 5). Se queda para las del
-- proceso anterior sin compañía —preseleccionadas o con el NDA enviado—,
-- que no tienen otro camino. Es integridad: vale también sin sesión.
-- -----------------------------------------------------------------------------

create or replace function app.firmar_candidatura(p_candidatura uuid, p_slug text, p_stage company_stage, p_tech_profile company_tech_profile, p_roadmap_template uuid default null, p_roadmap_start date default null, p_firmado_on date default current_date)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  c candidaturas%rowtype;
  v_company uuid;
begin
  if not app.is_iwl() then
    raise exception 'Firmar un acuerdo es del equipo de IWL.'
      using errcode = '42501';
  end if;

  select * into c from candidaturas where id = p_candidatura for update;

  if not found then
    raise exception 'Esa candidatura no existe.' using errcode = 'P0001';
  end if;

  if c.company_id is not null then
    raise exception 'Esa candidatura ya tiene compañía.' using errcode = 'P0001';
  end if;

  if c.estado = 'descartada' then
    raise exception 'Esa candidatura está descartada. Reábrela antes de firmar.'
      using errcode = 'P0001';
  end if;

  -- Sin compañía solo se firman las del proceso anterior: preseleccionadas
  -- o con el NDA enviado. Las demás pasan por los dos comités
  if c.estado not in ('preseleccionada', 'nda', 'entrada') then
    raise exception 'Se firma después de los dos comités: preselección y selección, con el Acuerdo aceptado por ella.'
      using errcode = 'P0001';
  end if;

  if c.situacion_societaria is null then
    raise exception 'Falta la situación societaria: di si hay sociedad, si está en constitución o si no la hay.'
      using errcode = 'P0001';
  end if;

  if c.situacion_societaria = 'constituida'
     and (c.forma_juridica is null or coalesce(c.denominacion_social, '') = '' or coalesce(c.cif, '') = '') then
    raise exception 'Con sociedad constituida hacen falta la forma jurídica, la denominación social y el CIF.'
      using errcode = 'P0001';
  end if;

  if jsonb_array_length(coalesce(c.acuerdo_firmantes, '[]')) = 0 then
    raise exception 'Falta decir quién firma el Acuerdo.' using errcode = 'P0001';
  end if;

  v_company := app.crear_compania(
    p_name              => c.nombre,
    p_slug              => p_slug,
    p_stage             => p_stage,
    p_tech_profile      => p_tech_profile,
    p_entry_state       => coalesce(c.estado_verificado, c.estado_declarado),
    p_roadmap_template  => p_roadmap_template,
    p_roadmap_start     => p_roadmap_start,
    p_sector            => c.sector,
    p_one_liner         => c.one_liner,
    p_cohort_id         => c.cohort_id,
    p_female_leadership_pct => c.liderazgo_femenino_pct,
    p_founded_on        => null,
    p_website           => c.website
  );

  -- La situación pasa a la compañía; el disparador ajusta lo que depende de ella
  update companies
  set situacion_societaria = c.situacion_societaria,
      constitucion_prevista = c.constitucion_prevista,
      forma_juridica = c.forma_juridica,
      denominacion_social = c.denominacion_social,
      cif = c.cif
  where id = v_company;

  update candidaturas
  set company_id = v_company,
      estado = 'firmada',
      acuerdo_firmado_on = coalesce(p_firmado_on, current_date)
  where id = p_candidatura;

  return v_company;
end;
$$;

-- =============================================================================
-- Cada paso del embudo avanza solo, con la acción que lo cumple
--
-- REVISION, 25 dic. El paso deja de moverse a mano:
--
--   · Presentada → En revisión: alguien de IWL abre la ficha o un adjunto.
--   · En revisión → Reunión: se propone (o se anota) la primera reunión.
--   · Reunión → Comité de preselección: se guarda su acta.
--   · Lo demás ya lo movían las actas y las firmas.
--
-- Aquí y no en cada acción de la pantalla: el paso es consecuencia de un
-- hecho que está en la base, y así no hay forma de que uno pase sin el otro.
-- «Corregir el paso» queda para dirección, con motivo.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. «Qué ha pasado» dice por qué cambió cada paso
--
-- Quien mueve deja el porqué en una variable de la transacción y el
-- disparador que ya apuntaba el cambio lo escribe. Se vacía al usarla: un
-- segundo cambio en la misma transacción no hereda el motivo del primero.
-- -----------------------------------------------------------------------------

-- Redefinición de `20261001100000_candidaturas.sql`
create or replace function app.registrar_cambio_de_estado()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_porque text := nullif(current_setting('app.porque_paso', true), '');
  v_actor uuid := nullif(current_setting('app.actor_paso', true), '')::uuid;
begin
  if new.estado is distinct from old.estado then
    insert into candidatura_eventos (candidatura_id, tipo, desde, hasta, titulo, created_by)
    values (
      new.id, 'cambio_estado', old.estado, new.estado,
      case
        when new.estado = 'descartada' then coalesce(new.descartada_motivo, 'Descartada')
        when v_porque is not null then v_porque
        when old.estado = 'descartada' then 'se reabrió donde se quedó'
        when new.estado = 'presentada' and old.estado = 'borrador' then 'envió la candidatura'
        when new.estado = 'firmada' then 'firmaron el Acuerdo las dos partes'
      end,
      coalesce(auth.uid(), v_actor)
    );
    perform set_config('app.porque_paso', '', true), set_config('app.actor_paso', '', true);
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create or replace function app.pasar_a(
  p_candidatura uuid, p_hasta estado_candidatura, p_desde estado_candidatura[], p_porque text, p_actor uuid default null
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_movida boolean;
begin
  perform set_config('app.porque_paso', coalesce(p_porque, ''), true),
          set_config('app.actor_paso', coalesce(p_actor::text, ''), true);
  update candidaturas set estado = p_hasta where id = p_candidatura and estado = any (p_desde) and estado <> p_hasta;
  v_movida := found;
  -- Si no había nada que mover, el motivo no se queda para el siguiente
  perform set_config('app.porque_paso', '', true), set_config('app.actor_paso', '', true);
  return v_movida;
end;
$$;

revoke all on function app.pasar_a(uuid, estado_candidatura, estado_candidatura[], text, uuid) from public, anon, authenticated;

-- El nombre como se lee en «Qué ha pasado»: con apellidos, y sin inventar a nadie
create or replace function app.quien_fue(p_profile uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select nullif(trim(concat_ws(' ', full_name, last_name)), '') from profiles where id = p_profile),
    'alguien de IWL')
$$;

revoke all on function app.quien_fue(uuid) from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 2. Presentada → En revisión, al abrirla
--
-- Solo la primera vez: si dirección la corrige a «Presentada», volver a
-- abrirla no deshace la corrección. La que no ha pasado el filtro no se
-- mueve: abrirla es justo como se decide el filtro.
-- -----------------------------------------------------------------------------

create or replace function app.empezar_revision(p_candidatura uuid, p_que text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from candidaturas where id = p_candidatura and estado = 'presentada' and coalesce(filtro, 'pasa') = 'pasa'
  ) or exists (
    select 1 from candidatura_eventos
    where candidatura_id = p_candidatura and tipo = 'cambio_estado' and desde = 'presentada' and hasta <> 'descartada'
  ) then
    return false;
  end if;
  return app.pasar_a(p_candidatura, 'en_revision', '{presentada}', app.quien_fue(auth.uid()) || ' ' || p_que, auth.uid());
end;
$$;

revoke all on function app.empezar_revision(uuid, text) from public, anon, authenticated;

create or replace function public.abrir_candidatura(p_candidatura uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not app.is_iwl() then
    raise exception 'El embudo es del equipo de IWL.' using errcode = '42501';
  end if;
  return app.empezar_revision(p_candidatura, 'abrió la ficha');
end;
$$;

revoke all on function public.abrir_candidatura(uuid) from public, anon;
grant execute on function public.abrir_candidatura(uuid) to authenticated;

-- Redefinición de `20261223100000_abrir_adjuntos_candidatura.sql`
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

  -- Mirar lo que ha mandado es revisarla
  if app.is_iwl() then
    perform app.empezar_revision(d.candidatura_id, 'abrió «' || d.nombre || '»');
  end if;

  return query select d.storage_path, d.candidatura_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. En revisión → Reunión, con la primera reunión
--
-- En revisión manual del filtro también se puede hablar con ella: la
-- reunión se guarda y el paso espera a que el filtro se decida.
-- -----------------------------------------------------------------------------

create or replace function app.paso_de_la_reunion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Con compañía, las reuniones son de la preselección: no mueven nada
  if exists (
    select 1 from candidaturas
    where id = new.candidatura_id and company_id is null and coalesce(filtro, 'pasa') = 'pasa'
  ) then
    perform app.pasar_a(
      new.candidatura_id, 'reunion', '{presentada,en_revision}',
      app.quien_fue(coalesce(auth.uid(), new.created_by))
        || case when new.estado = 'celebrada' then ' anotó una reunión' else ' propuso la primera reunión' end,
      coalesce(auth.uid(), new.created_by)
    );
  end if;
  return new;
end;
$$;

drop trigger if exists candidatura_reuniones_paso on candidatura_reuniones;
create trigger candidatura_reuniones_paso
  after insert on candidatura_reuniones
  for each row execute function app.paso_de_la_reunion();

-- -----------------------------------------------------------------------------
-- 4. Reunión → Comité de preselección, y Preseleccionada → Comité de
--    selección, al guardar el acta
--
-- Redefinición de `20261224110000_dos_comites.sql`, que solo movía la de
-- selección. Borrar el borrador la devuelve a donde estaba, salvo que quede
-- otra acta: una aplazada sigue en comité.
-- -----------------------------------------------------------------------------

create or replace function app.paso_del_acta_de_seleccion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid;
  v_antes estado_candidatura;
begin
  if tg_op = 'INSERT' then
    v_actor := coalesce(auth.uid(), new.created_by);
    if new.tipo = 'seleccion' then
      perform app.pasar_a(new.candidatura_id, 'comite_seleccion', '{preseleccionada}',
                          app.quien_fue(v_actor) || ' guardó el acta del comité de selección', v_actor);
    else
      perform app.pasar_a(new.candidatura_id, 'comite', '{presentada,en_revision,reunion}',
                          app.quien_fue(v_actor) || ' guardó el acta del comité de preselección', v_actor);
    end if;
    return new;
  end if;

  if old.cerrada_at is not null then return old; end if;

  if old.tipo = 'seleccion' then
    if not exists (
      select 1 from comite_actas
      where candidatura_id = old.candidatura_id and tipo = 'seleccion' and cerrada_at is null and id <> old.id
    ) then
      perform app.pasar_a(old.candidatura_id, 'preseleccionada', '{comite_seleccion}',
                          'se borró el borrador del acta del comité de selección', auth.uid());
    end if;
  elsif not exists (select 1 from comite_actas where candidatura_id = old.candidatura_id and id <> old.id) then
    select desde into v_antes from candidatura_eventos
    where candidatura_id = old.candidatura_id and tipo = 'cambio_estado' and hasta = 'comite'
    order by created_at desc limit 1;
    if v_antes in ('presentada', 'en_revision', 'reunion') then
      perform app.pasar_a(old.candidatura_id, v_antes, '{comite}',
                          'se borró el borrador del acta del comité de preselección', auth.uid());
    end if;
  end if;
  return old;
end;
$$;

/*
 * Redefinición de `20261224110000_dos_comites.sql`: igual, con el porqué de
 * cada paso.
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
      perform app.pasar_a(a.candidatura_id, 'acuerdo', '{preseleccionada,comite_seleccion}',
                          'firmaron todos el acta del comité de selección: entra', p_profile);
    else
      perform set_config('app.actor_paso', p_profile::text, true);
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
    perform app.pasar_a(a.candidatura_id, 'preseleccionada', '{presentada,en_revision,reunion,comite}',
                        'firmaron todos el acta del comité de preselección', p_profile);
    -- El estadio que confirma o cambia el comité
    update candidaturas set estado_verificado = coalesce(a.estadio, estado_verificado) where id = a.candidatura_id;
    -- Con el NDA aceptado al principio, la preselección crea la compañía
    if exists (select 1 from nda_firmas where candidatura_id = a.candidatura_id) then
      perform app.crear_compania_en_entrada(a.candidatura_id, p_profile);
    end if;
  elsif a.decision = 'descartada' then
    perform set_config('app.actor_paso', p_profile::text, true);
    update candidaturas
    set estado = 'descartada', descartada_desde = estado,
        descartada_at = now(), descartada_motivo = a.motivo
    where id = a.candidatura_id and estado not in ('firmada', 'descartada');
  else
    -- Aplazada: se queda en Comité, con su fecha de revisión
    perform app.pasar_a(a.candidatura_id, 'comite', '{presentada,en_revision,reunion}',
                        'el comité de preselección la aplazó', p_profile);
  end if;

  insert into candidatura_eventos (candidatura_id, tipo, titulo, detalle, created_by)
  values (a.candidatura_id, 'comite', 'Acta del comité de preselección firmada · ' || a.decision, a.resumen, p_profile);

  return true;
end;
$$;

-- -----------------------------------------------------------------------------
-- 5. A mano no se mueve
--
-- Lo que mueve el paso son funciones y disparadores `security definer`, que
-- corren como su dueño. Un `update` directo con la sesión de alguien corre
-- como `authenticated`, y ese es el que no pasa. Por eso esta función NO es
-- `security definer`: tiene que ver quién escribe de verdad.
--
-- Con la sesión siguen pasando dos cosas, que son decisiones de una persona:
-- descartar, y reabrir en el paso en que se quedó.
-- -----------------------------------------------------------------------------

create or replace function app.guard_paso_a_mano()
returns trigger
language plpgsql
as $$
begin
  if new.estado is not distinct from old.estado or current_user <> 'authenticated' then return new; end if;
  if new.estado = 'descartada' then return new; end if;
  if old.estado = 'descartada'
     -- Entre paréntesis: el `then` del `case` cerraría el `if` antes de tiempo
     and new.estado = (case when old.descartada_desde = 'comite_seleccion' then 'preseleccionada'
                            else coalesce(old.descartada_desde, 'en_revision') end) then
    return new;
  end if;
  raise exception 'El paso cambia solo, con lo que lo cumple. Si está mal, dirección lo arregla con «Corregir el paso».'
    using errcode = '42501';
end;
$$;

drop trigger if exists candidaturas_guard_paso_a_mano on candidaturas;
create trigger candidaturas_guard_paso_a_mano
  before update of estado on candidaturas
  for each row execute function app.guard_paso_a_mano();

create or replace function public.corregir_paso(p_candidatura uuid, p_estado estado_candidatura, p_motivo text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  c candidaturas%rowtype;
begin
  if not app.is_admin() then
    raise exception 'Corregir el paso es de dirección.' using errcode = '42501';
  end if;
  if length(trim(coalesce(p_motivo, ''))) < 3 then
    raise exception 'Escribe qué se corrige y por qué. Queda en «Qué ha pasado».' using errcode = 'P0001';
  end if;
  if p_estado not in ('presentada', 'en_revision', 'reunion', 'comite') then
    raise exception 'A ese paso no se lleva corrigiendo: lo dan las actas y las firmas.' using errcode = 'P0001';
  end if;
  select * into c from candidaturas where id = p_candidatura for update;
  if not found or c.estado in ('borrador', 'firmada', 'descartada') then
    raise exception 'Solo se corrige el paso de una candidatura abierta.' using errcode = 'P0001';
  end if;
  if c.estado = p_estado then
    raise exception 'Ya está en ese paso.' using errcode = 'P0001';
  end if;
  -- Con compañía no vuelve atrás: lo dice `guard_descarte_preseleccionada`
  perform app.pasar_a(p_candidatura, p_estado, array[c.estado],
                      app.quien_fue(auth.uid()) || ' corrigió el paso. ' || trim(p_motivo), auth.uid());
end;
$$;

revoke all on function public.corregir_paso(uuid, estado_candidatura, text) from public, anon;
grant execute on function public.corregir_paso(uuid, estado_candidatura, text) to authenticated;

-- -----------------------------------------------------------------------------
-- 6. La cuenta que se crea sola no le quita el papel a nadie
--
-- Redefinición de `20261224110000_dos_comites.sql`.
-- -----------------------------------------------------------------------------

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

  -- La cuenta se crea sola al cerrarse el acta: si el correo de contacto es
  -- el de alguien de IWL, un mentor o un revisor, no se le cambia el papel
  if exists (select 1 from profiles where id = p_profile and role not in ('candidata', 'fundadora')) then
    raise exception 'Ese correo ya es de una cuenta de IWL o de su red: cambia el correo de contacto de la candidatura.'
      using errcode = 'P0001';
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

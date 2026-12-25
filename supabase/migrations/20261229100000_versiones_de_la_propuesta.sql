/*
 * Versiones de la propuesta de Acuerdo (REVISION, 23 dic).
 *
 * La copia de cada propuesta ya se guardaba (`anexo_versiones`). Faltaban
 * dos cosas para que «la versión vigente» signifique algo:
 *
 *   1. Se acepta una versión concreta. Con la página abierta mientras IWL
 *      proponía otra, ella aceptaba unas cifras que no había leído.
 *   2. Con la propuesta enviada, la hoja de ruta no cambia por debajo. Es el
 *      apartado I del Anexo y su copia se hace al proponer: si se movía un
 *      hito después, se firmaba algo distinto de lo que ella aceptó.
 */

drop function public.aceptar_anexo(uuid);
drop function app.aceptar_anexo(uuid);

create function app.aceptar_anexo(p_anexo uuid, p_version uuid default null)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_estado  estado_anexo;
  v_vigente uuid;
begin
  -- Bloqueada primero: que nadie proponga otra entre mirar y aceptar
  select status into v_estado from annexes where id = p_anexo for update;
  select id into v_vigente from anexo_versiones
  where annex_id = p_anexo and momento = 'propuesto'
  order by created_at desc limit 1;

  if v_estado is null or v_estado not in ('propuesto', 'comentado') or v_vigente is distinct from p_version then
    raise exception 'La propuesta ha cambiado desde que abriste esta página. Vuelve a cargarla para leer la de ahora antes de aceptarla.'
      using errcode = 'P0001';
  end if;

  update annexes set status = 'aceptado' where id = p_anexo;
end;
$$;

create function public.aceptar_anexo(p_anexo uuid, p_version uuid default null)
returns void
language sql
set search_path to 'public'
as $$ select app.aceptar_anexo(p_anexo, p_version) $$;

revoke all on function app.aceptar_anexo(uuid, uuid) from public, anon;
revoke all on function public.aceptar_anexo(uuid, uuid) from public, anon;
grant execute on function app.aceptar_anexo(uuid, uuid) to authenticated, service_role;
grant execute on function public.aceptar_anexo(uuid, uuid) to authenticated, service_role;

-- -----------------------------------------------------------------------------
-- La hoja de ruta de una propuesta abierta
-- -----------------------------------------------------------------------------

/*
 * Hay una propuesta en manos de ella y todavía ningún Acuerdo firmado. Con
 * uno firmado, la hoja de ruta ya está viva y la gobierna
 * `guard_hito_tras_firma`: proponer un Anexo nuevo no puede parar el trabajo.
 */
create function app.hoja_en_propuesta(p_company uuid)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $$
  select not app.hoja_firmada(p_company)
     and exists (select 1 from companies where id = p_company)
     and exists (
       select 1 from annexes
       where company_id = p_company and status in ('propuesto', 'comentado', 'aceptado')
     )
$$;

revoke all on function app.hoja_en_propuesta(uuid) from public, anon;
grant execute on function app.hoja_en_propuesta(uuid) to authenticated, service_role;

-- De integridad: vale también sin sesión
create function app.guard_hoja_en_propuesta()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_company uuid;
  v_cambia  boolean := true;
begin
  if tg_op = 'DELETE' then v_company := old.company_id; else v_company := new.company_id; end if;

  if tg_table_name = 'milestones' then
    if tg_op = 'UPDATE' then
      v_cambia := (old.stage_id is not null or new.stage_id is not null)
        and (new.title, new.success_criteria, new.due_date, new.stage_id, new.fundamental, new.from_tramo, new.met_on_entry)
            is distinct from
            (old.title, old.success_criteria, old.due_date, old.stage_id, old.fundamental, old.from_tramo, old.met_on_entry);
    elsif tg_op = 'INSERT' then
      -- «Constituir la sociedad» entra y sale solo, con la situación societaria
      v_cambia := new.stage_id is not null and new.origin is distinct from 'societario';
    else
      v_cambia := old.stage_id is not null and old.origin is distinct from 'societario';
    end if;
  elsif tg_op = 'UPDATE' then
    v_cambia := (new.name, new.starts_on, new.ends_on, new.tramo)
                is distinct from (old.name, old.starts_on, old.ends_on, old.tramo);
  end if;

  if v_cambia and app.hoja_en_propuesta(v_company) then
    raise exception 'La hoja de ruta va en la propuesta de Acuerdo que ya tiene ella. Para cambiarla, devuelve la propuesta a borrador, en Programa y Anexo.'
      using errcode = '42501';
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger milestones_guard_propuesta
  before insert or update or delete on milestones
  for each row execute function app.guard_hoja_en_propuesta();

create trigger roadmap_stages_guard_propuesta
  before insert or update or delete on roadmap_stages
  for each row execute function app.guard_hoja_en_propuesta();

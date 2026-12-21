-- =============================================================================
-- La convocatoria, con una sola regla (REVISION, 21 dic)
--
-- Luciana abrió la convocatoria en el Embudo, guardó, y /presentarse decía
-- que no había ninguna. El Embudo miraba solo la casilla; la página pública,
-- la casilla y la fecha de cierre, que se había quedado en una fecha pasada.
-- Dos reglas para la misma pregunta: cada pantalla decía una cosa.
--
-- Ahora la pregunta la contesta una función, `app.admite_candidaturas`, y la
-- usan la página pública, el Embudo y la función que admite una
-- candidatura. Y el día es el de Madrid, no el de UTC: una convocatoria que
-- cierra hoy admite hasta las 23:59 de hoy en Madrid. Con `current_date` en
-- una base en UTC, entre las 00:00 y la 01:00 de Madrid (02:00 en verano)
-- todavía era ayer, y una que cerraba ayer seguía admitiendo.
-- =============================================================================

create or replace function app.hoy_madrid()
returns date
language sql
stable
as $$ select (now() at time zone 'Europe/Madrid')::date $$;

create or replace function app.admite_candidaturas(p_abierta boolean, p_cierra date)
returns boolean
language sql
stable
as $$ select coalesce(p_abierta, false) and (p_cierra is null or p_cierra >= app.hoy_madrid()) $$;

grant execute on function app.hoy_madrid to anon, authenticated;
grant execute on function app.admite_candidaturas to anon, authenticated;

-- La de /presentarse, ahora con la regla común
create or replace function app.convocatoria_abierta()
returns table (nombre text, cierra date, texto text)
language sql
stable
security definer
set search_path = public
as $$
  select c.name, c.convocatoria_cierra, c.convocatoria_texto
  from cohorts c
  where app.admite_candidaturas(c.convocatoria_abierta, c.convocatoria_cierra)
  order by c.start_date desc
  limit 1
$$;

/*
 * La que admite una candidatura, `aceptar_nda`, repite la condición dentro
 * de un cuerpo largo. Reescribirla entera para cambiar una línea era
 * arriesgar el resto. Con la zona de Madrid en la función, su
 * `current_date` es el mismo día que el de `app.hoy_madrid()`, y la
 * condición queda igual que la de `app.admite_candidaturas`.
 */
alter function app.aceptar_nda set timezone to 'Europe/Madrid';

/*
 * Para el Embudo: cada cohorte, si está marcada y si de verdad admite.
 * `security invoker`: la lee quien mira, con su RLS sobre `cohorts`.
 */
create or replace function public.estado_convocatorias()
returns table (
  id uuid,
  nombre text,
  marcada boolean,
  cierra date,
  texto text,
  admite boolean
)
language sql
stable
security invoker
set search_path = public
as $$
  select c.id, c.name, c.convocatoria_abierta, c.convocatoria_cierra, c.convocatoria_texto,
         app.admite_candidaturas(c.convocatoria_abierta, c.convocatoria_cierra)
  from cohorts c
  order by c.start_date desc
$$;

revoke all on function public.estado_convocatorias from public;
grant execute on function public.estado_convocatorias to authenticated;

/*
 * Guardar no puede dejarla abierta con una fecha pasada. Es un guardián de
 * integridad: vale lo escriba quien lo escriba. Solo mira cuando cambian
 * la casilla o la fecha, para que una cohorte cuya convocatoria caducó
 * sola se pueda seguir editando en lo demás.
 */
create or replace function app.guard_convocatoria()
returns trigger
language plpgsql
as $$
begin
  if new.convocatoria_abierta
     and new.convocatoria_cierra is not null
     and new.convocatoria_cierra < app.hoy_madrid()
     and (tg_op = 'INSERT'
          or new.convocatoria_abierta is distinct from old.convocatoria_abierta
          or new.convocatoria_cierra is distinct from old.convocatoria_cierra)
  then
    raise exception 'La fecha de cierre ya ha pasado: pon una de hoy en adelante o deja la convocatoria cerrada.'
      using errcode = 'P0001';
  end if;
  return new;
end
$$;

drop trigger if exists guard_convocatoria on cohorts;
create trigger guard_convocatoria
  before insert or update of convocatoria_abierta, convocatoria_cierra on cohorts
  for each row execute function app.guard_convocatoria();

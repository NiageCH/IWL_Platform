/*
 * El enlace de la videollamada sale solo al confirmarse la reunión, y la
 * firma de IWL en el Acuerdo se le dice a ella por correo (REVISION, 30 dic).
 *
 * El enlace lo pone la base, en el disparador que ya exigía que lo hubiera:
 * una reunión se confirma por dos caminos —elige ella, con su testigo o su
 * sesión, o acepta IWL— y así no hay uno que se lo salte.
 */

/*
 * La sala fija de cada persona de IWL. En su tabla y no en `profiles`: el
 * perfil lo lee quien comparte compañía, y con este enlace se entra en
 * cualquiera de sus reuniones.
 */
create table if not exists salas_reuniones (
  profile_id uuid primary key references profiles (id) on delete cascade,
  enlace text not null check (enlace ~ '^https?://[^[:space:]]+$'),
  updated_at timestamptz not null default now()
);

comment on table salas_reuniones is
  'El enlace permanente de Meet, Zoom o Teams de una persona de IWL. Se usa al confirmarse una videollamada que propuso.';

alter table salas_reuniones enable row level security;

drop policy if exists salas_reuniones_propia on salas_reuniones;
create policy salas_reuniones_propia on salas_reuniones
  for all to authenticated
  using (profile_id = auth.uid() and app.is_iwl())
  with check (profile_id = auth.uid() and app.is_iwl());

revoke all on salas_reuniones from anon;
grant select, insert, update, delete on salas_reuniones to authenticated;
grant all on salas_reuniones to service_role;

-- Redefinición de `20261111160000_reunion_cambio_con_motivo.sql`
create or replace function app.guard_reunion()
returns trigger
language plpgsql
security definer
set search_path = extensions, public
as $$
begin
  if new.estado = 'confirmada' then
    if new.elegida is null then
      raise exception 'Una reunión confirmada tiene su franja elegida.' using errcode = 'P0001';
    end if;
    if not exists (select 1 from jsonb_array_elements(new.franjas) f where f ->> 'inicio' = new.elegida ->> 'inicio') then
      raise exception 'La franja elegida no es una de las propuestas.' using errcode = 'P0001';
    end if;
  end if;
  if new.estado = 'cancelada' and length(trim(coalesce(new.cancelada_motivo, ''))) = 0 then
    raise exception 'Cancelar una reunión lleva su motivo.' using errcode = 'P0001';
  end if;
  if tg_op = 'UPDATE' and old.estado = 'confirmada' and new.estado = 'propuesta'
     and length(trim(coalesce(new.cambiada_motivo, ''))) = 0 then
    raise exception 'Cambiar una reunión confirmada lleva su motivo.' using errcode = 'P0001';
  end if;
  /*
   * Al confirmarse, el enlace se pone solo: la sala de quien la propuso o,
   * si no tiene, una de Jitsi que no se puede adivinar (128 bits). Uno que
   * ya estuviera —de antes de este cambio— se respeta.
   */
  new.enlace := nullif(trim(coalesce(new.enlace, '')), '');
  if new.formato = 'videollamada' and new.estado = 'confirmada' and new.enlace is null
     and (tg_op = 'INSERT' or old.estado <> 'confirmada') then
    new.enlace := coalesce(
      (select s.enlace from salas_reuniones s
       join profiles p on p.id = s.profile_id and p.is_active
       where s.profile_id = new.propuesta_por),
      'https://meet.jit.si/IWL-' || encode(gen_random_bytes(16), 'hex')
    );
  end if;
  if new.formato = 'videollamada' and new.estado = 'confirmada' and new.enlace is null then
    raise exception 'Una videollamada confirmada lleva su enlace.' using errcode = 'P0001';
  end if;
  if new.formato = 'presencial' and length(trim(coalesce(new.direccion, ''))) = 0 then
    raise exception 'Una reunión presencial lleva su dirección.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

do $$
declare
  v_def text;
begin
  select pg_get_constraintdef(oid) into v_def from pg_constraint
  where conrelid = 'public.correos'::regclass and conname = 'correos_evento_check';
  execute 'alter table correos drop constraint correos_evento_check';
  execute 'alter table correos add constraint correos_evento_check '
    || replace(v_def, 'ARRAY[', 'ARRAY[''acuerdo_firmado''::text, ''reunion_enlace''::text, ');
end;
$$;

-- =============================================================================
-- Fuera el proceso de antes del 22 de noviembre (REVISION, 25 dic)
--
-- Entonces el NDA iba después de la preselección: IWL lo enviaba, ella lo
-- firmaba con su cuenta, dirección lo contrafirmaba —o registraba uno
-- firmado fuera— y la candidatura se firmaba desde su ficha, sin comité de
-- selección. Hoy el NDA se acepta con una casilla antes de presentarse, y
-- la compañía nace al cerrarse el acta de preselección.
--
-- En producción no queda ninguna de aquellas, así que se van las funciones.
-- Se quedan los datos: los valores «nda» y «entrada» del tipo, las columnas
-- de la contrafirma y las filas que haya. Lo que cuenta la historia tiene
-- que poder seguir leyéndose.
-- =============================================================================

-- Los disparadores, antes que las funciones a las que llaman
drop trigger candidaturas_nda_sin_plantilla on candidaturas;
drop trigger nda_plantillas_propia on nda_plantillas;
drop function app.guard_nda_sin_plantilla();
drop function app.al_guardar_nda_propio();

-- Firmar desde la ficha
drop function public.firmar_candidatura(uuid, text, company_stage, company_tech_profile, uuid, date, date);
drop function app.firmar_candidatura(uuid, text, company_stage, company_tech_profile, uuid, date, date);

-- La firma del NDA, la contrafirma y el de fuera
drop function public.firmar_nda(uuid, uuid, text, uuid, text, jsonb, text, text);
drop function app.firmar_nda(uuid, uuid, text, uuid, text, jsonb, text, text);
drop function public.contrafirmar_nda(uuid, uuid, text, text);
drop function app.contrafirmar_nda(uuid, uuid, text, text);
drop function public.registrar_nda_externo(uuid, uuid, date, uuid, text);
drop function app.registrar_nda_externo(uuid, uuid, date, uuid, text);
drop function app.nda_completo(uuid, uuid);

-- En qué punto estaba, y con qué texto
drop function public.estado_nda(uuid);
drop function app.estado_nda(uuid);
drop function public.datos_nda(uuid);

-- Dar acceso a una fundadora sin pasar por su candidatura: sin botón que la llame
drop function public.dar_acceso_fundadora(uuid, uuid);
drop function app.dar_acceso_fundadora(uuid, uuid);

/*
 * Dar acceso ya no mira si el NDA se puede enviar: está aceptado desde
 * antes de presentarse. Lo demás, igual que en `20261225100000`.
 */
create or replace function app.dar_acceso_candidatura(p_candidatura uuid, p_profile uuid)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_company uuid;
begin
  if auth.uid() is not null and not app.is_iwl() then
    raise exception 'Dar acceso a una candidata es del equipo de IWL.'
      using errcode = '42501';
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

drop function app.nda_no_enviable(uuid);
drop function public.plantilla_nda_de(uuid);
drop function app.plantilla_nda_de(uuid);

/*
 * Nadie vuelve a entrar en un paso retirado. El Embudo ya no los enseña, y
 * una candidatura ahí desaparecería de la pantalla sin que nadie lo viera.
 * Es de integridad, así que vale también sin sesión. Las que estuvieran ya
 * ahí no se tocan: solo se mira al cambiar de paso.
 */
create function app.guard_paso_retirado()
returns trigger
language plpgsql
set search_path to 'public'
as $$
begin
  if new.estado in ('nda', 'entrada') and (tg_op = 'INSERT' or old.estado is distinct from new.estado) then
    raise exception 'Ese paso es del proceso anterior y ya no se usa.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger candidaturas_paso_retirado
  before insert or update of estado on candidaturas
  for each row execute function app.guard_paso_retirado();

-- Contrafirmar ya no se puede: el aviso que lo pedía se cierra
update avisos set cerrado_at = now() where tipo = 'nda_firmado' and cerrado_at is null;

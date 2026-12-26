-- El Acuerdo no se propone sin hoja de ruta (REVISION, 26 dic).
--
-- La propuesta lleva las tres cosas: Acuerdo, Anexo y hoja de ruta. Hasta
-- ahora se podía enviar sin la tercera. Es de integridad, así que vale
-- también sin sesión. Cuenta cualquier hoja, también las de antes de los
-- cuatro tramos: a esas el asistente no les genera otra, y pedir tramos las
-- dejaría sin poder proponer una renovación.
--
-- Lo ya propuesto no se toca: solo se mira al pasar de borrador a propuesto.
-- Recreada desde su última definición.

CREATE OR REPLACE FUNCTION app.guard_estado_anexo()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    if not exists (select 1 from roadmap_stages where company_id = new.company_id) then
      raise exception 'Falta generar la hoja de ruta: va dentro de la propuesta. Se prepara en Programa y Anexo.' using errcode = 'P0001';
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
$function$;

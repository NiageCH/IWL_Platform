/*
 * Cuándo entró cada persona por última vez (REVISION, 25 dic · Personas y
 * accesos en dos pestañas).
 *
 * `last_sign_in_at` solo se mueve al escribir la contraseña: quien no cierra
 * la sesión parecería llevar meses sin aparecer. La sesión guarda cuándo se
 * renovó, así que vale la más reciente de las dos.
 *
 * Vive en `auth`, que nadie lee desde fuera: la función contesta solo esto, y
 * solo a IWL o a la propia persona.
 */
create or replace function app.ultimo_acceso(target_profile uuid)
returns timestamptz
language sql
stable
security definer
set search_path to 'auth', 'public'
as $$
  select greatest(
    u.last_sign_in_at,
    (select max(s.refreshed_at) at time zone 'UTC' from auth.sessions s where s.user_id = u.id)
  )
  from auth.users u
  where u.id = target_profile
    and (app.is_iwl() or auth.uid() = target_profile)
$$;

revoke all on function app.ultimo_acceso(uuid) from public, anon;
grant execute on function app.ultimo_acceso(uuid) to authenticated, service_role;

-- Desde la última definición (20261120100000), con la columna nueva al final
create or replace view public.admin_personas with (security_invoker = true) as
 SELECT p.id,
    p.email,
    p.full_name,
    p.last_name,
    p.job_title,
    p.expertise,
    p.bio,
    p.cv_path,
    p.role,
    p.is_active,
    p.archived_at,
    p.created_at,
    o.name AS organization_name,
    app.persona_tiene_actividad(p.id) AS tiene_actividad,
    app.puede_cambiar_correo(p.id) AS correo_editable,
    COALESCE(( SELECT jsonb_agg(jsonb_build_object('company_id', c.id, 'company_name', c.name, 'company_slug', c.slug, 'archivada', c.archived_at IS NOT NULL, 'member_role', m.member_role, 'title', m.title, 'assigned_hours', m.assigned_hours, 'rate_profile', m.rate_profile, 'starts_on', m.starts_on, 'ends_on', m.ends_on, 'imputadas', COALESCE(h.horas, 0::numeric), 'tareas_abiertas', COALESCE(t.abiertas, 0::bigint)) ORDER BY c.name) AS jsonb_agg
           FROM company_members m
             JOIN companies c ON c.id = m.company_id
             LEFT JOIN LATERAL ( SELECT sum(ch.hours) AS horas
                   FROM contribution_hours ch
                  WHERE ch.company_id = m.company_id AND ch.profile_id = m.profile_id AND ch.session_status IS DISTINCT FROM 'anulada'::estado_sesion) h ON true
             LEFT JOIN LATERAL ( SELECT count(*) AS abiertas
                   FROM tasks tk
                  WHERE tk.company_id = m.company_id AND tk.owner_id = m.profile_id AND (tk.status = ANY (ARRAY['pendiente'::estado_tarea, 'en_curso'::estado_tarea, 'bloqueada'::estado_tarea]))) t ON true
          WHERE m.profile_id = p.id), '[]'::jsonb) AS asignaciones,
    p.photo_path,
    p.linkedin_url,
    app.ultimo_acceso(p.id) AS ultimo_acceso
   FROM profiles p
     LEFT JOIN organizations o ON o.id = p.organization_id;

-- =============================================================================
-- Mentoría de las compañías de demostración
--
-- Lo que hay que poder ver aquí es que la misma persona coordina un proyecto
-- y entra de apoyo en otro. Si todos los mentores fueran principales en todo,
-- la distinción no se probaría nunca.
-- =============================================================================

/*
 * Un mentor más, para que la coordinación se reparta.
 *
 * El perfil lo crea el trigger `on_auth_user_created` a partir de los
 * metadatos, así que aquí solo se crea la cuenta: insertar el perfil a mano
 * antes que el usuario viola la clave ajena contra `auth.users`.
 */
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new,
  email_change_token_current, email_change, phone_change, phone_change_token,
  reauthentication_token
)
values (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-0000-0002-000000000042',
  'authenticated', 'authenticated', 'mentor2@iwl.test',
  crypt('iwl-local-2026', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Mentoría comercial"}'::jsonb,
  now(), now(),
  '', '', '', '', '', '', '', ''
)
on conflict (id) do nothing;

insert into auth.identities (
  provider_id, user_id, identity_data, provider, created_at, updated_at
)
values (
  '00000000-0000-0000-0002-000000000042',
  '00000000-0000-0000-0002-000000000042',
  jsonb_build_object(
    'sub', '00000000-0000-0000-0002-000000000042',
    'email', 'mentor2@iwl.test'
  ),
  'email', now(), now()
)
on conflict do nothing;

/*
 * El rol lo pone la semilla: desde
 * 20260929120000_el_rol_no_lo_pone_el_cliente.sql el trigger no lo lee de
 * los metadatos, porque ahí escribe quien se registra.
 */
update profiles
set organization_id = '00000000-0000-0000-0001-000000000001',
    role = 'mentor'
where email = 'mentor2@iwl.test';

/*
 * Su Acuerdo de colaboración, firmado por las dos partes (REVISION, 28 dic):
 * sin él la base no deja asignarles ninguna compañía. Va antes de las
 * asignaciones por eso.
 *
 * La plantilla es de prueba y lo dice. La de verdad se carga desde la
 * semilla local, que no está en el repositorio, y en la nube la pega
 * dirección en Programa.
 */
insert into mentor_plantillas (version, texto, hash)
select 0, $acuerdo$# Acuerdo de mentor de prueba

TEXTO DE PRUEBA. NO ES UN ACUERDO.

En {{lugar}}, en la fecha de la última de las firmas del registro.

### REUNIDOS

De una parte, Inception Woman Lab. Y de otra, {{nombre_apellidos}}, con documento {{documento}} y domicilio en {{domicilio}}, en adelante «el Mentor».

### CLÁUSULAS

## 01 OBJETO DE LA PRUEBA

Las partes de la prueba se comprometen a **no tomar este texto por un acuerdo de verdad**.

## 09 CONFIDENCIALIDAD

Hasta que firmen las dos partes, el Mentor no ve nada de ninguna compañía.

### FIRMAS

::: firma
POR
**Inception Woman Lab, S.L.**
Nombre: la dirección de IWL
:::

::: firma
EL MENTOR
**{{nombre_apellidos}}**
Documento de identidad: {{documento}}
:::

### ANEXO I · PERFIL DEL MENTOR

**Nombre y apellidos:** {{nombre_apellidos}}

**Documento:** {{documento}}

**Domicilio:** {{domicilio}}

**Correo electrónico y teléfono:** {{correo}} · {{telefono}}

**Trayectoria profesional:** {{trayectoria}}

**Áreas de especialización:** {{areas}}

**Sectores en que puede intervenir:** {{sectores}}

**Disponibilidad general:** {{disponibilidad}}

**Relaciones declaradas:** {{relaciones}}

**Perfil profesional público:** {{perfil_publico}}

::: firma
POR
**Inception Woman Lab, S.L.**
Nombre: la dirección de IWL
:::

::: firma
EL MENTOR
**{{nombre_apellidos}}**
Documento de identidad: {{documento}}
:::
$acuerdo$, ''
where not exists (select 1 from mentor_plantillas);

-- En local contrafirma la dirección de prueba
update platform_settings
set value = jsonb_build_object('profile_id', p.id, 'nombre', 'Administradora de prueba', 'cargo', 'Administradora')
from profiles p
where key = 'mentor_contrafirmante' and p.email = 'admin@iwl.test';

insert into mentor_documentos (
  profile_id, tipo, numero, plantilla_id, plantilla_version, datos, texto, texto_hash,
  firmado_at, firmante_nombre, firmante_documento, firmante_correo,
  contrafirmado_at, contrafirmante_id, contrafirmante_nombre, contrafirmante_cargo, contrafirmante_correo
)
select p.id, 'acuerdo', 0, t.id, t.version,
       jsonb_build_object(
         'documento', '00000000T', 'domicilio', 'Calle de Prueba 1, 29001 Málaga', 'telefono', '600 000 000',
         'trayectoria', 'Trayectoria de prueba en desarrollo de producto.', 'areas', 'Producto, Ventas',
         'sectores', jsonb_build_array('HealthTech', 'AgroTech'), 'otros_sectores', '',
         'disponibilidad', 'Dos tardes por semana', 'relaciones', 'Ninguna', 'perfil_publico', ''),
       'Acuerdo de prueba de ' || p.full_name || ', firmado en la semilla.', '',
       now() - interval '30 days', p.full_name, '00000000T', p.email,
       now() - interval '29 days', a.id, 'Administradora de prueba', 'Administradora', a.email
from profiles p
cross join lateral (select id, version from mentor_plantillas order by version limit 1) t
cross join lateral (select id, email from profiles where email = 'admin@iwl.test') a
where p.email in ('mentor@iwl.test', 'mentor2@iwl.test')
  and not exists (select 1 from mentor_documentos d where d.profile_id = p.id);

/*
 * Las asignaciones.
 *
 * «Mentoría producto» coordina Marea y apoya en Raíz; «Mentoría comercial»
 * al revés. Esa es la situación que el modelo tiene que soportar y la que
 * prueban los tests.
 */
insert into company_members (
  company_id, profile_id, member_role, title,
  assigned_hours, rate_profile, starts_on, ends_on
)
select c.id, p.id, v.papel::company_member_role, v.titulo,
       v.horas::numeric, v.perfil, v.desde::date, v.hasta::date
from (values
  ('marea-clinica', 'mentor@iwl.test', 'mentor_principal',
   'Coordinación del proyecto', 120, 'especialista', '2026-03-09', '2026-12-13'),
  ('marea-clinica', 'mentor2@iwl.test', 'mentor_secundario',
   'Estrategia comercial', 40, 'especialista', '2026-06-29', '2026-12-13'),
  ('raiz-sensorica', 'mentor2@iwl.test', 'mentor_principal',
   'Coordinación del proyecto', 140, 'socio', '2026-01-28', '2026-10-27'),
  ('raiz-sensorica', 'mentor@iwl.test', 'mentor_secundario',
   'Producto y hardware', 60, 'ingenieria', '2026-02-25', '2026-06-02')
) as v(slug, correo, papel, titulo, horas, perfil, desde, hasta)
join companies c on c.slug = v.slug
join profiles p on p.email = v.correo
on conflict (company_id, profile_id, member_role) do nothing;

-- Parte de las horas ya imputadas pasan a llevar el nombre de quien las hizo,
-- para que la dedicación de cada mentor tenga contra qué medirse
update contribution_hours h
set profile_id = p.id
from profiles p, companies c
where p.email = 'mentor@iwl.test'
  and c.slug = 'marea-clinica'
  and h.company_id = c.id
  and h.person_name in ('Especialista de producto', 'Especialista comercial');

update contribution_hours h
set profile_id = p.id
from profiles p, companies c
where p.email = 'mentor2@iwl.test'
  and c.slug = 'raiz-sensorica'
  and h.company_id = c.id
  and h.person_name = 'Especialista de materia';

-- -----------------------------------------------------------------------------
-- Tareas
-- -----------------------------------------------------------------------------

insert into tasks (
  company_id, stage_id, owner_id, side, title, description,
  priority, status, due_date, estimated_hours, source_entity
)
select c.id, s.id, p.id, v.lado::lado_avance, v.titulo, v.descripcion,
       v.prioridad::prioridad_tarea, v.estado::estado_tarea,
       v.fecha::date, v.horas::numeric, 'seed'
from (values
  ('marea-clinica', 'De facturación a invertible', 'mentor@iwl.test', 'iwl',
   'Revisar el guion de venta con la responsable comercial',
   'Segunda pasada tras las dos primeras ventas, para ajustar objeciones.',
   'alta', 'en_curso', '2026-09-30', 6),
  ('marea-clinica', 'De facturación a invertible', 'mentor2@iwl.test', 'iwl',
   'Calcular el coste de adquisición del trimestre',
   'Con el embudo ya instrumentado, cerrar el número para el hito.',
   'alta', 'bloqueada', '2026-09-20', 8),
  ('marea-clinica', 'De facturación a invertible', 'fundadora@marea.test', 'compania',
   'Cerrar la segunda venta sin el fundador',
   'Falta una para dar por cumplido el hito de venta repetible.',
   'alta', 'en_curso', '2026-10-04', null),
  ('marea-clinica', 'De facturación a invertible', 'mentor@iwl.test', 'iwl',
   'Preparar el guion de la reunión con fondos de salud',
   null, 'media', 'pendiente', '2026-10-20', 4),
  ('raiz-sensorica', 'De facturación a invertible', 'mentor2@iwl.test', 'iwl',
   'Acompañar las reuniones con los tres fondos priorizados',
   'Preparación previa y seguimiento posterior de cada una.',
   'alta', 'en_curso', '2026-10-10', 12),
  ('raiz-sensorica', 'De facturación a invertible', 'fundadora@raiz.test', 'compania',
   'Actualizar el modelo financiero con el cierre de septiembre',
   null, 'media', 'pendiente', '2026-10-05', null),
  ('raiz-sensorica', 'De facturación a invertible', 'mentor2@iwl.test', 'iwl',
   'Revisar la nueva tarifa del tramo pequeño a los dos meses',
   'Comprobar que la subida no se ha llevado por delante la conversión.',
   'media', 'pendiente', '2026-10-15', 3)
) as v(slug, etapa, correo, lado, titulo, descripcion, prioridad, estado, fecha, horas)
join companies c on c.slug = v.slug
join roadmap_stages s on s.company_id = c.id and s.name = v.etapa
join profiles p on p.email = v.correo;

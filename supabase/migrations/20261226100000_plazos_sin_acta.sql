-- Los plazos de «¿La llevamos a comité o la descartamos?», editables en
-- Administración → Programa (REVISION, 25 dic), como el tope del diagnóstico.
insert into platform_settings (key, value, description) values (
  'reunion_sin_acta_dias',
  '{"atencion_dias": 7, "vencido_dias": 14}'::jsonb,
  'Días desde una reunión anotada y sin acta para preguntar a dirección si va a comité o se descarta (atención), y para darlo por vencido.'
)
on conflict (key) do nothing;

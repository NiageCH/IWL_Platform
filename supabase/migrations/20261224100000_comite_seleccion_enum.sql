-- =============================================================================
-- El paso nuevo del proceso de dos comités, en su propia migración
--
-- Postgres no deja usar un valor de enum en la misma transacción en que se
-- añade. La siguiente migración (`20261224110000_dos_comites.sql`) lo usa.
--
-- El proceso (REVISION, 23 y 24 dic): Presentada → En revisión → Reunión →
-- Comité de preselección → Preseleccionada → Comité de selección →
-- Propuesta de Acuerdo → Seleccionada. Lo nuevo es el comité de selección,
-- entre la preselección y la propuesta.
-- =============================================================================

alter type estado_candidatura add value if not exists 'comite_seleccion' after 'preseleccionada';

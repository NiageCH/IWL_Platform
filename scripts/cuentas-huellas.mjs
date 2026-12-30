/**
 * Todo lo que apunta a una cuenta (`profiles`), por cómo se comporta al
 * borrarla. Sacado de las claves ajenas el 22 dic; `tests/rls/cuentas.test.ts`
 * lo compara con la base, para que no se quede viejo como la lista del
 * 5 nov de `--limpiar`, que no conocía sesiones, actas ni NDA.
 *
 * Cada entrada es `[tabla, columna]`.
 */

/** `on delete cascade`: se borran con la cuenta */
export const SE_BORRAN = [
  ["avisos", "para"], ["avisos", "profile_id"], ["comments", "author_id"],
  ["company_members", "profile_id"], ["digest_computed_notices", "profile_id"],
  ["mentor_documentos", "profile_id"], ["mentor_margenes", "profile_id"],
  ["objections", "raised_by"], ["salas_reuniones", "profile_id"],
];

/**
 * `no action` o `restrict`: mientras haya una fila, la base no deja borrar
 * la cuenta. Las de `no action` se pueden vaciar antes (quitarle el autor);
 * una firma de acta de comité, no: es la firma.
 */
export const IMPIDEN = [
  ["candidatura_documentos", "created_by"], ["candidatura_enlaces", "created_by"],
  ["candidatura_eventos", "created_by"], ["candidatura_peticiones", "created_by"],
  ["candidaturas", "created_by"], ["candidaturas", "descartada_por"],
  ["comite_firmas", "profile_id"],
];
export const NO_SE_QUITAN = ["comite_firmas"];

/** `on delete set null`: se quedan, sin autor */
export const SIN_AUTOR = [
  ["activity_log", "actor_id"], ["acuerdo_plantillas", "created_by"],
  ["anexo_comentarios", "profile_id"], ["anexo_firmas", "profile_id"],
  ["anexo_comentarios", "respondido_por"], ["anexo_versiones", "autor_id"],
  ["annexes", "aceptado_por"], ["annexes", "created_by"], ["annexes", "propuesto_por"],
  ["avisos", "cerrado_por"], ["baselines", "created_by"], ["bp_section_versions", "author_id"],
  ["bp_sections", "updated_by"], ["bp_sections", "validated_by"],
  ["candidatura_reuniones", "created_by"], ["candidatura_reuniones", "propuesta_por"],
  ["candidaturas", "filtro_decidido_por"], ["candidaturas", "profile_id"],
  ["candidaturas", "recomendada_por"], ["cap_table_entries", "created_by"],
  ["cash_commitments", "created_by"], ["cash_disbursements", "created_by"],
  ["comite_actas", "created_by"], ["comite_actas", "mentor_principal_id"],
  ["comments", "resolved_by"], ["companies", "archived_by"], ["companies", "cerrada_por"],
  ["companies", "created_by"], ["companies", "situacion_confirmada_por"],
  ["company_kpis", "created_by"], ["company_pillars", "created_by"], ["contacts", "created_by"],
  ["contribution_hours", "created_by"], ["contribution_hours", "profile_id"],
  ["contribution_items", "created_by"], ["correos", "created_by"], ["correos", "profile_id"],
  ["dd_item_status_history", "changed_by"], ["dd_items", "created_by"], ["dd_items", "owner_id"],
  ["dd_items", "validated_by"],
  ["deliverables", "created_by"], ["document_access_log", "profile_id"],
  ["document_versions", "uploaded_by"], ["documents", "created_by"],
  ["entry_checks", "answered_by"], ["entry_checks", "verified_by"],
  ["evidence_links", "created_by"], ["findings", "created_by"], ["hypotheses", "created_by"],
  ["introductions", "created_by"], ["introductions", "introduced_by"],
  ["kpi_value_history", "changed_by"], ["kpi_values", "created_by"],
  ["mentor_documentos", "contrafirmante_id"], ["mentor_plantillas", "created_by"],
  ["milestone_reviews", "author_id"], ["milestones", "confirmed_by"], ["milestones", "created_by"],
  ["milestones", "delivered_by"], ["milestones", "reviewer_id"], ["monthly_updates", "reviewed_by"],
  ["monthly_updates", "submitted_by"], ["nda_firmas", "contrafirmante_id"],
  ["nda_firmas", "firmante_id"], ["nda_plantillas", "created_by"], ["objections", "resolved_by"],
  ["progress_entries", "author_id"], ["readiness_snapshots", "created_by"],
  ["roadmap_stages", "created_by"], ["roadmap_template_milestones", "retired_by"],
  ["session_agreements", "created_by"], ["session_agreements", "owner_id"],
  ["session_events", "author_id"], ["tasks", "completed_by"], ["tasks", "created_by"],
  ["tasks", "owner_id"], ["tech_assessments", "created_by"], ["tech_assessments", "reviewer_id"],
  ["tech_findings", "created_by"], ["tech_plan_items", "created_by"],
  ["tech_questionnaire_answers", "answered_by"], ["tech_review_sessions", "created_by"],
  ["tech_scores", "scored_by"], ["work_sessions", "closed_by"], ["work_sessions", "registered_by"],
];

/**
 * Tablas de lo congelado: un guardián rechaza el `update` de quitar el
 * autor. Una fila aquí impide borrar la cuenta igual que una de `IMPIDEN`.
 * Pasó con la línea base el 5 nov. Leídos los guardianes el 22 dic:
 * rechazan todo `update` los de `anexo_versiones`, `baselines`,
 * `milestone_reviews`, `nda_plantillas` y `session_events`
 * (`decisiones_incorporacion` se fue con los dos comités, 24 dic).
 * `comite_actas`, solo si alguien firmó el acta: aquí
 * cuenta siempre, que avisar de más no rompe nada.
 *
 * No es la lista entera de lo que puede pararlo: cualquier fila de una
 * compañía cerrada tampoco se edita (`guard_compania_cerrada`). Por eso
 * borrar es una sola sentencia: si un guardián dice que no, la cuenta se
 * queda entera y sale el motivo. `work_sessions` lo deja a propósito.
 */
export const CONGELADAS = [
  "anexo_versiones", "baselines", "comite_actas",
  "milestone_reviews", "nda_plantillas", "session_events",
];

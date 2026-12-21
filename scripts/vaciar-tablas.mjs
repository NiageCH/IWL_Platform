/**
 * Lo que cuelga de una compañía y de una candidatura, para `nube:vaciar`.
 *
 * Todo cae en cascada al borrar la fila madre: estas listas no deciden qué
 * se borra, sirven para contarlo antes y dejarlo en la constancia. Se
 * quedaron viejas una vez —el script del 5 nov hablaba de fases y no
 * conocía sesiones, actas ni NDA aceptados— y nadie lo vio, así que
 * `tests/rls/vaciar.test.ts` las compara con las claves ajenas de la base:
 * una tabla nueva que cuelgue de una de las dos y no esté aquí, la hace
 * fallar.
 */

/** Las que llevan `company_id` hacia `companies` */
export const DE_LA_COMPANIA = [
  "activity_log", "anexo_comentarios", "anexo_versiones", "annex_pillars", "annexes",
  "avisos", "baselines", "bp_section_versions", "bp_sections", "cap_table_entries",
  "cash_commitments", "cash_disbursements", "comments", "company_kpis", "company_members",
  "company_pillars", "contribution_hours", "contribution_items", "correos",
  "dd_item_status_history", "dd_items", "decisiones_incorporacion", "deliverables",
  "document_access_log", "document_versions", "documents", "entry_checks", "evidence_links",
  "findings", "hypotheses", "introductions", "kpi_value_history", "kpi_values",
  "milestone_reviews", "milestones", "monthly_updates", "objections", "progress_entries",
  "readiness_snapshots", "roadmap_stages", "session_agreements", "session_events", "tasks",
  "tech_assessments", "tech_findings", "tech_plan_items", "tech_questionnaire_answers",
  "tech_review_sessions", "tech_scores", "work_sessions",
];

/** Las que llevan `candidatura_id` hacia `candidaturas` */
export const DE_LA_CANDIDATURA = [
  "avisos", "candidatura_documentos", "candidatura_enlaces", "candidatura_eventos",
  "candidatura_peticiones", "candidatura_reuniones", "comite_actas", "correos",
  "nda_firmas", "nda_plantillas",
];

/**
 * Las que cuelgan un nivel más abajo y no llevan ninguno de los dos ids:
 * se cuentan a través de su madre.
 */
export const DE_SEGUNDO_NIVEL = [
  { tabla: "comite_firmas", madre: "comite_actas", columna: "acta_id", de: "candidatura" },
];

/**
 * Los ficheros, por bucket. Las rutas empiezan por el id de su dueña
 * (`lib/acciones/subidas.ts`, `presentarse.ts`, `nda.ts`, `comite.ts`).
 * `fotos` y `personas` son de las personas, no de una compañía ni de una
 * candidatura: no se tocan.
 */
export const BUCKETS_COMPANIA = ["data-room", "logos"];
export const BUCKETS_CANDIDATURA = ["candidaturas"];

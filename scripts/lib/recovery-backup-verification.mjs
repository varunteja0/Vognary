export const requiredRecoveryMigration = "0023_recovery_v1";
export const pre0053RecoveryMigrations = [
  "0023_recovery_v1",
  "0024_recovery_inbound_receipts",
  "0025_recovery_renewal_alerts",
  "0026_recovery_inbound_retention",
];
export const pre0053IntegrityMigrations = pre0053RecoveryMigrations.slice(1);
export const pre0053IntegrityTriggers = [
  "connector_evidence_running_job_guard",
  "connector_sync_jobs_recovery_cutover_guard",
  "renewal_alert_deliveries_recovery_cutover_guard",
];
export const requiredAutopilotIntegrityMigrations = [
  "0045_autopilot_mandate_execution_immutability",
  "0046_billed_window_immutability",
  "0047_billed_window_insert_immutability",
  "0048_receipt_sender_provenance",
  "0049_recovery_merchant_identity",
  "0050_recovery_commitment_lifecycle",
  "0051_recovery_change_signals",
  "0052_recovery_correction_learning",
  "0053_phase_a_receipt_activation",
  "0054_recovery_commitment_context",
  "0055_recovery_decision_cycles",
  "0056_decision_cycle_expected_amount",
  "0057_commitment_control_v0",
  "0058_workspace_invites",
  "0059_control_authority_hardening",
  "0060_control_outcome_authorization_window",
  "0061_control_outcome_observation_honesty",
  "0062_control_outcome_basis_constraint_name",
  "0063_control_authorization_expiry_verdict",
  "0064_control_expired_verdict_integrity",
  "0065_control_attention_outbox",
  "0066_control_attention_provider_events",
  "0067_control_follow_through",
  "0068_control_attention_target_identity",
  "0069_control_projection_empty_windows",
  "0070_zoho_books_observations",
  "0071_zoho_books_watermark_guards",
  "0072_zoho_books_exact_reviews",
  "0073_zoho_books_recovery_incidents",
  "0074_zoho_books_incident_generations",
  "0075_zoho_books_dispositions",
  "0076_control_provider_bills",
  "0077_control_provider_bill_admission_guards",
  "0078_supplier_revenue_protection",
];
export const pre0057IntegrityMigrations = requiredAutopilotIntegrityMigrations.filter(
  (migration) =>
    migration !== "0057_commitment_control_v0"
    && migration !== "0058_workspace_invites"
    && migration !== "0059_control_authority_hardening"
    && migration !== "0060_control_outcome_authorization_window"
    && migration !== "0061_control_outcome_observation_honesty"
    && migration !== "0062_control_outcome_basis_constraint_name"
    && migration !== "0063_control_authorization_expiry_verdict"
    && migration !== "0064_control_expired_verdict_integrity"
    && migration !== "0065_control_attention_outbox"
    && migration !== "0066_control_attention_provider_events"
    && migration !== "0067_control_follow_through"
    && migration !== "0068_control_attention_target_identity"
    && migration !== "0069_control_projection_empty_windows"
    && migration !== "0070_zoho_books_observations"
    && migration !== "0071_zoho_books_watermark_guards"
    && migration !== "0072_zoho_books_exact_reviews"
    && migration !== "0073_zoho_books_recovery_incidents"
    && migration !== "0074_zoho_books_incident_generations"
    && migration !== "0075_zoho_books_dispositions"
    && migration !== "0076_control_provider_bills"
    && migration !== "0077_control_provider_bill_admission_guards"
    && migration !== "0078_supplier_revenue_protection",
);
export const requiredAutopilotIntegrityTriggers = [
  "control_evaluation_amount_basis",
  "control_decision_amount_basis",
  "control_gross_approval_cap",
  "control_provider_comparison_admission",
  "control_provider_comparison_valid",
  "commitment_control_decisions_immutable",
  "commitment_control_evaluation_evidence_immutable",
  "commitment_control_evaluations_immutable",
  "commitment_control_exception_reviews_immutable",
  "commitment_control_outcome_observations_immutable",
  "commitment_control_policies_immutable",
  "commitment_control_proposals_immutable",
  "commitment_control_reconciliations_immutable",
  "product_events_workspace_activated_immutable",
  "recovery_billing_year_anchors_immutable",
  "recovery_cancellation_events_append_only_trigger",
  "recovery_candidate_events_immutable",
  "recovery_classification_snapshots_immutable",
  "recovery_correction_outcomes_append_only_trigger",
  "recovery_covered_windows_billed_immutable",
  "recovery_execution_attempts_immutable",
  "recovery_executions_immutable",
  "recovery_fee_ledger_immutable",
  "recovery_inbound_alias_milestones_immutable",
  "recovery_inbound_sender_assessments_immutable_trigger",
  "recovery_merchant_links_currency_trigger",
  "recovery_merchant_signals_append_only_trigger",
  "recovery_operator_actions_immutable",
  "recovery_standing_mandate_events_immutable",
  "recovery_standing_mandates_immutable",
  "zoho_books_disposition_immutable",
  "zoho_books_review_immutable",
  "zoho_books_snapshot_immutable",
  "zoho_books_grant_valid",
  "zoho_books_grant_immutable",
  "zoho_books_source_identity",
  "zoho_books_snapshot_grant_valid",
  "recovery_provider_bill_link_valid",
  "recovery_provider_bill_authority",
  "recovery_provider_bill_link_immutable",
  "recovery_provider_bill_lineage_required",
  "recovery_provider_bill_no_commitment",
  "recovery_provider_bill_no_evaluation",
  "supplier_case_events_immutable",
  "supplier_cases_guard",
  "supplier_checks_immutable",
  "supplier_dispatch_photos_immutable",
  "supplier_dispatches_immutable",
  "supplier_rows_immutable",
  "supplier_sources_guard",
].sort();
export const pre0057IntegrityTriggers = requiredAutopilotIntegrityTriggers.filter(
  (trigger) => !trigger.startsWith("commitment_control_") && !trigger.startsWith("zoho_books_")
    && !trigger.startsWith("control_") && !trigger.startsWith("recovery_provider_bill_")
    && !trigger.startsWith("supplier_"),
);

export const requiredAutopilotAuditCountKeys = [
  "standing_mandate_events",
  "candidate_events",
  "operator_actions",
  "classification_snapshots",
  "executions",
  "execution_attempts",
];

export const requiredCommitmentControlCountKeys = [
  "commitment_control_policies",
  "commitment_control_proposals",
  "commitment_control_evaluations",
  "commitment_control_evaluation_evidence",
  "commitment_control_decisions",
  "commitment_control_reconciliations",
  "commitment_control_outcome_observations",
  "commitment_control_exception_reviews",
];
export const requiredProviderBillCountKeys = ["recovery_provider_bill_links"];

export const backupVerificationProfiles = ["pre-0053", "pre-0057", "current"];
export const requiredZohoBooksCountKeys = ["zoho_books_connections", "zoho_books_snapshots", "zoho_books_records", "zoho_books_reviews", "zoho_books_incidents", "zoho_books_dispositions", "zoho_books_grants"];

export function normalizeBackupVerificationProfile(value) {
  const profile = value?.trim() || "current";
  if (!backupVerificationProfiles.includes(profile)) {
    throw new Error(`Unknown backup verification profile: ${profile}`);
  }
  return profile;
}

export async function resolveBackupVerificationProfile(client, value) {
  if (value?.trim() !== "deployed") return normalizeBackupVerificationProfile(value);
  const head = await client.query(`select id from schema_migrations order by id desc limit 1`);
  const migrationHead = head.rows[0]?.id ?? null;
  const profile = backupVerificationProfiles.find(candidate => verificationProfile(candidate).migrationHead === migrationHead);
  if (!profile) {
    throw new Error(`No supported backup verification profile for database migration head ${migrationHead ?? "missing"}. Verify the migration ledger and add an exact reviewed profile before backing up.`);
  }
  return profile;
}

export function requiredRecoveryTablesForProfile(value) {
  const profile = normalizeBackupVerificationProfile(value);
  const base = [
    "recovery_workspace_states",
    "recovery_workspace_versions",
    "recovery_submissions",
    "recovery_sources",
    "recovery_commitments",
    "recovery_evidence",
    "recovery_commitment_evidence",
    "recovery_corrections",
    "recovery_decisions",
    "recovery_changes",
    "recovery_idempotency_keys",
    "recovery_inbound_aliases",
    "recovery_inbound_events",
    "recovery_inbound_replay_keys",
  ];
  if (profile === "pre-0053") return base;
  const recoveryThrough0056 = [
    ...base,
    "recovery_commitment_context",
    "recovery_decision_cycles",
    "recovery_standing_mandates",
    "recovery_action_candidates",
    "recovery_covered_windows",
    "recovery_fee_ledger",
    "recovery_execution_attempts",
    "recovery_standing_mandate_events",
    "recovery_candidate_events",
    "recovery_operator_actions",
    "recovery_classification_snapshots",
    "recovery_executions",
    "recovery_shadow_gate_snapshots",
    "recovery_notice_delivery_events",
    "recovery_autopilot_dead_letters",
    "recovery_billing_year_anchors",
    "recovery_notice_pending_events",
    "recovery_connected_mandate_cohort",
    "recovery_source_disconnections",
    "recovery_veto_notices",
    "recovery_provider_disables",
    "recovery_inbound_sender_assessments",
    "recovery_source_health",
  ];
  if (profile === "pre-0057") return recoveryThrough0056;
  return [
    ...recoveryThrough0056,
    "commitment_control_policies",
    "commitment_control_proposals",
    "commitment_control_evaluations",
    "commitment_control_evaluation_evidence",
    "commitment_control_decisions",
    "commitment_control_reconciliations",
    "commitment_control_outcome_observations",
    "commitment_control_exception_reviews",
    "recovery_provider_bill_links",
    ...requiredZohoBooksCountKeys,
  ];
}

function verificationProfile(value) {
  const profile = normalizeBackupVerificationProfile(value);
  if (profile === "pre-0053") {
    return {
        profile,
        migrationHead: "0026_recovery_inbound_retention",
        requiredMigrations: pre0053RecoveryMigrations,
        integrityMigrations: pre0053IntegrityMigrations,
        requiredTriggers: pre0053IntegrityTriggers,
      };
  }
  if (profile === "pre-0057") {
    return {
      profile,
      migrationHead: "0056_decision_cycle_expected_amount",
      requiredMigrations: [requiredRecoveryMigration, ...pre0057IntegrityMigrations],
      integrityMigrations: pre0057IntegrityMigrations,
      requiredTriggers: pre0057IntegrityTriggers,
    };
  }
  return {
    profile,
    migrationHead: "0078_supplier_revenue_protection",
    requiredMigrations: [requiredRecoveryMigration, ...requiredAutopilotIntegrityMigrations],
    integrityMigrations: requiredAutopilotIntegrityMigrations,
    requiredTriggers: requiredAutopilotIntegrityTriggers,
  };
}

export async function readRecoveryBackupVerification(client, requestedProfile = "current") {
  const profile = verificationProfile(requestedProfile);
  const head = await client.query(`select id from schema_migrations order by id desc limit 1`);
  const migrationHead = head.rows[0]?.id ?? null;
  if (migrationHead !== profile.migrationHead) {
    throw new Error(`Database migration head is ${migrationHead ?? "missing"}; ${profile.profile} backup requires ${profile.migrationHead}.`);
  }
  const requiredMigrations = profile.requiredMigrations;
  const migrations = await client.query(
    `select id from schema_migrations where id = any($1::text[]) order by id`,
    [requiredMigrations],
  );
  const appliedMigrations = new Set(migrations.rows.map((row) => row.id));
  const missingMigrations = requiredMigrations.filter((id) => !appliedMigrations.has(id));
  if (missingMigrations.length) throw new Error(`Database is missing required migrations: ${missingMigrations.join(", ")}`);
  const triggers = await client.query(
    `select trigger.tgname as name
     from pg_trigger trigger
     join pg_class relation on relation.oid = trigger.tgrelid
     join pg_namespace namespace on namespace.oid = relation.relnamespace
     where namespace.nspname = 'public'
       and not trigger.tgisinternal
       and trigger.tgname = any($1::text[])
     order by trigger.tgname`,
    [profile.requiredTriggers],
  );
  const integrityTriggers = triggers.rows.map((row) => row.name);
  const foundTriggers = new Set(integrityTriggers);
  const missingTriggers = profile.requiredTriggers.filter((name) => !foundTriggers.has(name));
  if (missingTriggers.length) throw new Error(`Database is missing required integrity triggers: ${missingTriggers.join(", ")}`);

  const countQuery = profile.profile === "pre-0053"
    ? pre0053CountQuery
    : profile.profile === "pre-0057"
      ? pre0057CountQuery
      : currentCountQuery;
  const result = await client.query(countQuery);

  return {
    profile: profile.profile,
    migrationHead,
    requiredMigration: requiredRecoveryMigration,
    requiredIntegrityMigrations: [...profile.integrityMigrations],
    integrityTriggers,
    recoveryWorkspaceCounts: result.rows[0],
  };
}

const pre0053CountQuery = `select
       (select count(*)::text from recovery_workspace_states) as workspace_states,
       (select count(*)::text from recovery_workspace_versions) as workspace_versions,
       (select count(*)::text from recovery_submissions) as submissions,
       (select count(*)::text from recovery_sources) as sources,
       (select count(*)::text from recovery_commitments) as commitments,
       (select count(*)::text from recovery_evidence) as evidence,
       (select count(*)::text from recovery_commitment_evidence) as commitment_evidence,
       (select count(*)::text from recovery_corrections) as corrections,
       (select count(*)::text from recovery_decisions) as decisions,
       (select count(*)::text from recovery_changes) as changes,
       (select count(*)::text from recovery_idempotency_keys) as idempotency_keys,
       (select count(*)::text from recovery_inbound_aliases) as inbound_aliases,
       (select count(*)::text from recovery_inbound_events) as inbound_events,
       (select count(*)::text from recovery_inbound_replay_keys) as inbound_replay_keys`;

const pre0057CountQuery =
    `select
       (select count(*)::text from recovery_workspace_states) as workspace_states,
       (select count(*)::text from recovery_workspace_versions) as workspace_versions,
       (select count(*)::text from recovery_submissions) as submissions,
       (select count(*)::text from recovery_sources) as sources,
       (select count(*)::text from recovery_commitments) as commitments,
       (select count(*)::text from recovery_evidence) as evidence,
       (select count(*)::text from recovery_commitment_evidence) as commitment_evidence,
       (select count(*)::text from recovery_corrections) as corrections,
       (select count(*)::text from recovery_decisions) as decisions,
       (select count(*)::text from recovery_changes) as changes,
       (select count(*)::text from recovery_idempotency_keys) as idempotency_keys,
       (select count(*)::text from recovery_standing_mandates) as standing_mandates,
       (select count(*)::text from recovery_action_candidates) as action_candidates,
       (select count(*)::text from recovery_covered_windows) as covered_windows,
       (select count(*)::text from recovery_fee_ledger) as fee_ledger,
       (select count(*)::text from recovery_execution_attempts) as execution_attempts,
       (select count(*)::text from recovery_standing_mandate_events) as standing_mandate_events,
       (select count(*)::text from recovery_candidate_events) as candidate_events,
       (select count(*)::text from recovery_operator_actions) as operator_actions,
       (select count(*)::text from recovery_shadow_gate_snapshots) as shadow_gate_snapshots,
       (select count(*)::text from recovery_notice_delivery_events) as notice_delivery_events,
       (select count(*)::text from recovery_autopilot_dead_letters) as dead_letters,
       (select count(*)::text from recovery_billing_year_anchors) as billing_year_anchors,
       (select count(*)::text from recovery_notice_pending_events) as notice_pending_events,
       (select count(*)::text from recovery_connected_mandate_cohort) as connected_mandate_cohort,
       (select count(*)::text from recovery_source_disconnections) as source_disconnections,
       (select count(*)::text from recovery_veto_notices) as veto_notices,
       (select count(*)::text from recovery_classification_snapshots) as classification_snapshots,
       (select count(*)::text from recovery_executions) as executions,
       (select count(*)::text from recovery_provider_disables) as provider_disables,
       (select count(*)::text from recovery_inbound_aliases) as inbound_aliases,
       (select count(*)::text from recovery_inbound_events) as inbound_events,
      (select count(*)::text from recovery_inbound_sender_assessments) as inbound_sender_assessments,
            (select count(*)::text from recovery_source_health) as source_health,
        (select count(*)::text from recovery_inbound_replay_keys) as inbound_replay_keys`;

      const currentCountQuery = `${pre0057CountQuery},
      (select count(*)::text from commitment_control_policies) as commitment_control_policies,
      (select count(*)::text from commitment_control_proposals) as commitment_control_proposals,
      (select count(*)::text from commitment_control_evaluations) as commitment_control_evaluations,
      (select count(*)::text from commitment_control_evaluation_evidence) as commitment_control_evaluation_evidence,
      (select count(*)::text from commitment_control_decisions) as commitment_control_decisions,
      (select count(*)::text from commitment_control_reconciliations) as commitment_control_reconciliations,
      (select count(*)::text from commitment_control_outcome_observations) as commitment_control_outcome_observations,
      (select count(*)::text from commitment_control_exception_reviews) as commitment_control_exception_reviews,
      (select count(*)::text from zoho_books_connections) as zoho_books_connections,
      (select count(*)::text from zoho_books_snapshots) as zoho_books_snapshots,
      (select count(*)::text from zoho_books_records) as zoho_books_records,
      (select count(*)::text from zoho_books_reviews) as zoho_books_reviews,
      (select count(*)::text from zoho_books_incidents) as zoho_books_incidents,
      (select count(*)::text from zoho_books_dispositions) as zoho_books_dispositions,
      (select count(*)::text from zoho_books_grants) as zoho_books_grants,
      (select count(*)::text from recovery_provider_bill_links) as recovery_provider_bill_links`;

export function recoveryBackupVerificationMatches(expected, actual) {
  if (!expected || expected.requiredMigration !== requiredRecoveryMigration) return false;
  let profile;
  try {
    profile = verificationProfile(expected.profile);
  } catch {
    return false;
  }
  if (actual.profile !== profile.profile || expected.migrationHead !== profile.migrationHead || actual.migrationHead !== profile.migrationHead) return false;
  if (actual.requiredMigration !== expected.requiredMigration) return false;
  if (!sameStrings(expected.requiredIntegrityMigrations, profile.integrityMigrations)) return false;
  if (!sameStrings(actual.requiredIntegrityMigrations, profile.integrityMigrations)) return false;
  if (!sameStrings(expected.integrityTriggers, profile.requiredTriggers)) return false;
  if (!sameStrings(actual.integrityTriggers, profile.requiredTriggers)) return false;
  const expectedCounts = expected.recoveryWorkspaceCounts;
  const actualCounts = actual.recoveryWorkspaceCounts;
  if (!expectedCounts || !actualCounts) return false;
  if (profile.profile !== "pre-0053") {
    for (const key of requiredAutopilotAuditCountKeys) {
      if (!(key in expectedCounts) || !(key in actualCounts)) return false;
    }
  }
  if (profile.profile === "current") {
    for (const key of [...requiredCommitmentControlCountKeys, ...requiredZohoBooksCountKeys, ...requiredProviderBillCountKeys]) {
      if (!(key in expectedCounts) || !(key in actualCounts)) return false;
    }
  }
  const keys = Object.keys(actualCounts);
  return keys.length === Object.keys(expectedCounts).length
    && keys.every((key) => String(expectedCounts[key]) === String(actualCounts[key]));
}

function sameStrings(actual, expected) {
  return Array.isArray(actual)
    && actual.length === expected.length
    && actual.every((value, index) => value === expected[index]);
}

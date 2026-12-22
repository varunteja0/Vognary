import {
  independentSecurityAssessmentEvidenceFromEnvironment,
  isIndependentSecurityAssessmentCleared,
  type IndependentSecurityAssessmentEvidence,
} from "@/lib/commitment-control/security-assessment";

const workspaceUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type SupplierAccessReason = "preview-off" | "not-listed" | "security-assessment";
export type SupplierAccess = { allowed: boolean; reason: SupplierAccessReason | null };

type GateOptions = {
  preview?: string;
  value?: string;
  nodeEnv?: string;
  assessment?: IndependentSecurityAssessmentEvidence | null;
};

const local = (nodeEnv: string | undefined) => nodeEnv === "development" || nodeEnv === "test";

/** The public release is fixed examples only, even if a preview flag was inherited. */
export function supplierPreviewEnabled(options: GateOptions = {}) {
  const preview = Object.hasOwn(options, "preview") ? options.preview : process.env.VOGNARY_SUPPLIER_PREVIEW;
  const nodeEnv = Object.hasOwn(options, "nodeEnv") ? options.nodeEnv : process.env.NODE_ENV;
  return preview === "1" && local(nodeEnv);
}

function parseIds(value: string) {
  const entries = value.split(",").map(entry => entry.trim().toLowerCase()).filter(Boolean);
  return entries.every(entry => workspaceUuid.test(entry)) ? new Set(entries) : null;
}

/**
 * Supplier workspaces stay closed by default. "*" works only on a developer machine or in tests.
 * In production a workspace must be listed by id and the independent security assessment must be cleared.
 */
export function supplierAccess(workspaceId: string, options: GateOptions = {}): SupplierAccess {
  const preview = Object.hasOwn(options, "preview") ? options.preview : process.env.VOGNARY_SUPPLIER_PREVIEW;
  const value = Object.hasOwn(options, "value") ? options.value : process.env.VOGNARY_SUPPLIER_WORKSPACE_IDS;
  const nodeEnv = Object.hasOwn(options, "nodeEnv") ? options.nodeEnv : process.env.NODE_ENV;
  if (preview !== "1") return { allowed: false, reason: "preview-off" };
  if (!workspaceUuid.test(workspaceId) || !value?.trim()) return { allowed: false, reason: "not-listed" };
  if (value.trim() === "*") return local(nodeEnv) ? { allowed: true, reason: null } : { allowed: false, reason: "not-listed" };
  const ids = parseIds(value);
  if (!ids || !ids.has(workspaceId.toLowerCase())) return { allowed: false, reason: "not-listed" };
  if (local(nodeEnv)) return { allowed: true, reason: null };
  const assessment = options.assessment === undefined ? independentSecurityAssessmentEvidenceFromEnvironment() : options.assessment;
  return assessment !== null && isIndependentSecurityAssessmentCleared(assessment)
    ? { allowed: true, reason: null }
    : { allowed: false, reason: "security-assessment" };
}

/** The scheduled recheck asks the same gate for every workspace that holds supplier data. */
export function supplierCronWorkspaceFilter(workspaceIds: readonly string[], options: GateOptions = {}): string[] {
  return workspaceIds.filter(id => supplierAccess(id, options).allowed);
}

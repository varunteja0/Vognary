import type { CaseStatus, Digest } from "./digest";
import type { Lang } from "./i18n";
import type { Allowance, AllowanceCategory, Finding, LeakReport } from "./leak-check";
import type { ColumnMapping, RecordKind, SourceRef } from "./leak-import";
import type { Patterns } from "./patterns";

export const TRIAL_DAYS = 60;
const IST_OFFSET_MS = 330 * 60_000;

/** The calendar day in India. Checks run for this day so a late-evening upload does not land on tomorrow. */
export function indiaToday(now: number = Date.now()): string {
  return new Date(now + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** Day N of the free trial, counted from the first saved file. Null before then. */
export function trialDayOf(startedAt: string | null, today: string): number | null {
  if (!startedAt) return null;
  const start = indiaToday(Date.parse(startedAt));
  return Math.max(1, Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000) + 1);
}

export type SupplierSettings = {
  businessName: string;
  paymentTermsDays: number;
  disputeWindowDays: number | null;
  language: Lang;
  weeklyEmail: boolean;
  trialStartedAt: string | null;
};

export type SourceOrigin = "sheet" | "tally-xml";
export type SourceView = {
  id: string;
  kind: RecordKind;
  origin: SourceOrigin;
  fileName: string;
  recordCount: number;
  skippedCount: number;
  createdAt: string;
  removedAt: string | null;
};

export type RuleView = {
  buyerKey: string;
  buyerName: string;
  paymentTermsDays: number | null;
  disputeWindowDays: number | null;
  allowances: Partial<Record<AllowanceCategory, Allowance>>;
  updatedAt: string;
};

export type CaseEventKind = "opened" | "sent" | "outcome" | "assigned" | "note" | "recovered";
export type CaseEvent = { kind: CaseEventKind; detail: Record<string, unknown>; at: string };

export type CaseView = {
  id: string;
  findingId: string;
  invoiceKey: string;
  finding: Finding;
  status: CaseStatus;
  version: number;
  assignee: string | null;
  followUpOn: string | null;
  sentAt: string | null;
  closedAt: string | null;
  agreed: bigint | null;
  recovered: bigint;
  recoveredRows: SourceRef[];
  recoveredAt: string | null;
  openedAt: string;
  events: CaseEvent[];
};

export type CheckView = {
  id: string;
  asOf: string;
  reason: "upload" | "remove" | "rules" | "settings" | "manual" | "schedule";
  createdAt: string;
  recordCount: number;
  invoiceCount: number;
  billed: bigint;
  red: bigint;
  yellow: bigint;
  findingCount: number;
};

export type PhotoRole = "seal" | "load" | "pod";
export const PHOTO_ROLES: readonly PhotoRole[] = ["seal", "load", "pod"];

export type DispatchView = {
  id: string;
  clientId: string;
  invoiceNo: string;
  invoiceKey: string;
  cartons: number | null;
  vehicleNo: string | null;
  transporter: string | null;
  place: string | null;
  sealNo: string | null;
  dispatchedAt: string;
  photos: PhotoRole[];
};

export type MappingMemory = { kind: RecordKind; headers: string[]; mapping: ColumnMapping };

export type ReportView = Omit<LeakReport, "invoices">;

export type SupplierWorkspace = {
  asOf: string;
  role: "viewer" | "member" | "admin" | "owner";
  settings: SupplierSettings;
  trialDay: number | null;
  sources: SourceView[];
  rules: RuleView[];
  recordCount: number;
  overlapping: number;
  report: ReportView;
  digest: Digest;
  patterns: Patterns;
  cases: CaseView[];
  checks: CheckView[];
  dispatches: DispatchView[];
  mappings: MappingMemory[];
};

export type CaseAction =
  | { type: "sent" }
  | { type: "outcome"; status: "accepted" | "partial" | "rejected"; agreed?: bigint }
  | { type: "assign"; assignee: string | null; followUpOn: string | null }
  | { type: "note"; text: string };

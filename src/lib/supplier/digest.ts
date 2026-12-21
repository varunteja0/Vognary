import type { Finding, LeakReport } from "./leak-check";
import type { LeakRecord } from "./leak-import";

const ZERO = BigInt(0);
const DAY = 86_400_000;
const toDays = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / DAY;
const fromDays = (days: number) => new Date(days * DAY).toISOString().slice(0, 10);

export type CaseStatus = "open" | "sent" | "accepted" | "partial" | "rejected";
export const CLOSED_STATUSES: readonly CaseStatus[] = ["accepted", "partial", "rejected"];

export type DigestCase = { findingId: string; status: CaseStatus; recovered: bigint; recoveredOn: string | null };

export type Digest = {
  asOf: string;
  /** First day of the seven-day window ending on `asOf`. */
  from: string;
  /** Billed on invoices that fell due inside the window. */
  expected: bigint;
  /** Payments dated inside the window. */
  received: bigint;
  missing: bigint;
  toCheck: bigint;
  /** Overdue invoices that cannot be judged because the payment records stop too early. */
  unverified: bigint;
  /** Findings nobody has opened a case for yet. */
  actions: number;
  newFindings: Finding[];
  /** Findings whose dispute window closes within seven days, soonest first. */
  dueSoon: Finding[];
  recovered: bigint;
  recoveredCases: number;
  firstCheck: boolean;
};

/** The weekly summary: what came due, what arrived, what is missing, and what needs a decision now. */
export function buildDigest(input: {
  asOf: string;
  records: readonly LeakRecord[];
  report: LeakReport;
  previousFindingIds: readonly string[] | null;
  cases: readonly DigestCase[];
}): Digest {
  const end = toDays(input.asOf);
  const start = end - 6;
  const inWindow = (iso: string | null) => iso !== null && toDays(iso) >= start && toDays(iso) <= end;
  const caseByFinding = new Map(input.cases.map(item => [item.findingId, item]));
  const closed = (finding: Finding) => {
    const item = caseByFinding.get(finding.id);
    return item ? CLOSED_STATUSES.includes(item.status) : false;
  };
  const previous = input.previousFindingIds ? new Set(input.previousFindingIds) : null;
  const recoveredCases = input.cases.filter(item => item.recovered > ZERO && inWindow(item.recoveredOn));
  return {
    asOf: input.asOf,
    from: fromDays(start),
    expected: input.report.invoices.filter(invoice => inWindow(invoice.dueDate)).reduce((sum, invoice) => sum + invoice.billed, ZERO),
    received: input.records.filter(record => record.kind === "payment" && inWindow(record.date)).reduce((sum, record) => sum + record.amount, ZERO),
    missing: input.report.totals.red,
    toCheck: input.report.totals.yellow,
    unverified: input.report.totals.unverified,
    actions: input.report.findings.filter(finding => !caseByFinding.has(finding.id)).length,
    newFindings: previous ? input.report.findings.filter(finding => !previous.has(finding.id)) : [],
    dueSoon: input.report.findings
      .filter(finding => finding.daysLeft !== null && finding.daysLeft >= 0 && finding.daysLeft <= 7 && !closed(finding))
      .sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0) || (a.id < b.id ? -1 : 1)),
    recovered: recoveredCases.reduce((sum, item) => sum + item.recovered, ZERO),
    recoveredCases: recoveredCases.length,
    firstCheck: previous === null,
  };
}

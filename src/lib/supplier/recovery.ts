import { categorize } from "./leak-check";
import { invoiceKey, type LeakRecord, type SourceRef } from "./leak-import";
import { newRows } from "./sources";

const ZERO = BigInt(0);
const HUNDRED = BigInt(100);

export type RecoveryStatus = "none" | "partial" | "full";
export type RecoveryResult = { recovered: bigint; status: RecoveryStatus; rows: SourceRef[] };

/**
 * Money that arrived for a case's invoice after the case was opened.
 * Only new payments and cut reversals in later files count. Every rupee cites its row.
 */
export function measureRecovery(input: {
  invoiceKey: string;
  amount: bigint;
  before: readonly LeakRecord[];
  now: readonly LeakRecord[];
  tolerancePaise?: bigint;
}): RecoveryResult {
  const tolerance = input.tolerancePaise ?? HUNDRED;
  const rows = newRows(input.before, input.now).filter(record =>
    invoiceKey(record.invoiceNo) === input.invoiceKey &&
    (record.kind === "payment" || (record.kind === "deduction" && categorize(record.reason).reversal)));
  const total = rows.reduce((sum, record) => sum + record.amount, ZERO);
  if (total <= ZERO) return { recovered: ZERO, status: "none", rows: [] };
  const recovered = total > input.amount ? input.amount : total;
  return {
    recovered,
    status: recovered + tolerance >= input.amount ? "full" : "partial",
    rows: rows.map(record => record.source),
  };
}

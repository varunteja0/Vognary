/**
 * Tax a buyer of goods may withhold from a supplier's payment, by the law in force on the invoice date.
 * Buyers above the purchase threshold withhold 0.1% of the amount paid for goods. Whether a given buyer is
 * above the threshold is not in the supplier's files, so a gap this size is shown as "probably tax", never as
 * missing money, and never as certain.
 */
export type WithholdingRule = {
  id: string;
  law: string;
  section: string;
  /** First day the rule applies, YYYY-MM-DD, inclusive. */
  from: string;
  /** Last day the rule applies, inclusive. Null while it is still in force. */
  until: string | null;
  basisPoints: number;
};

export const WITHHOLDING_RULES: readonly WithholdingRule[] = [
  { id: "itact1961-194q", law: "Income-tax Act, 1961", section: "194Q", from: "2021-07-01", until: "2026-03-31", basisPoints: 10 },
  { id: "itact2025-393", law: "Income-tax Act, 2025", section: "393", from: "2026-04-01", until: null, basisPoints: 10 },
];

export function withholdingRule(day: string): WithholdingRule | null {
  return WITHHOLDING_RULES.find(rule => day >= rule.from && (rule.until === null || day <= rule.until)) ?? null;
}

const RUPEE = BigInt(100);

/** The most a buyer would usually withhold on this amount, rounded up to the next rupee. Zero before any rule. */
export function maxWithholding(paise: bigint, day: string): bigint {
  const rule = withholdingRule(day);
  if (!rule || paise <= BigInt(0)) return BigInt(0);
  const raw = paise * BigInt(rule.basisPoints);
  const perRupee = BigInt(10_000) * RUPEE;
  return ((raw + perRupee - BigInt(1)) / perRupee) * RUPEE;
}

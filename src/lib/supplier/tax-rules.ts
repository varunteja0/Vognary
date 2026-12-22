/**
 * Screening comparisons, not a determination of tax owed. Invoice dates alone do not establish
 * the withholding event, buyer eligibility, cumulative purchases or taxable base.
 */
export type WithholdingRule = {
  id: string;
  law?: string;
  section?: string;
  /** First day the rule applies, YYYY-MM-DD, inclusive. */
  from: string;
  /** Last day the rule applies, inclusive. Null while it is still in force. */
  until: string | null;
  basisPoints: number;
};

export const WITHHOLDING_RULES: readonly WithholdingRule[] = [
  { id: "itact1961-194q", law: "Income-tax Act, 1961", section: "194Q", from: "2021-07-01", until: "2026-03-31", basisPoints: 10 },
  { id: "goods-comparison", from: "2026-04-01", until: null, basisPoints: 10 },
];

export function withholdingRule(day: string): WithholdingRule | null {
  return WITHHOLDING_RULES.find(rule => day >= rule.from && (rule.until === null || day <= rule.until)) ?? null;
}

const RUPEE = BigInt(100);

/** Upper bound for the comparison, rounded up to the next rupee. */
export function maxWithholding(paise: bigint, day: string): bigint {
  const rule = withholdingRule(day);
  if (!rule || paise <= BigInt(0)) return BigInt(0);
  const raw = paise * BigInt(rule.basisPoints);
  const perRupee = BigInt(10_000) * RUPEE;
  return ((raw + perRupee - BigInt(1)) / perRupee) * RUPEE;
}

import { CATEGORY_WORDS } from "./format";
import type { Finding, FindingType, LeakReport } from "./leak-check";
import type { CaseStatus } from "./digest";

const ZERO = BigInt(0);

export type DispatchFact = { invoiceKey: string; place: string | null; transporter: string | null; photos: number };
export type CaseOutcome = { invoiceKey: string; status: CaseStatus };
export type PatternGroup = { key: string; label: string; amount: bigint; count: number };
export type WarningKind = "place-shortage" | "transporter-shortage" | "buyer-unexplained";
export type PatternWarning = { id: string; kind: WarningKind; label: string; count: number; amount: bigint; findingIds: string[] };
export type WinRate = { won: number; closed: number };
export type Patterns = {
  buyers: PatternGroup[];
  places: PatternGroup[];
  causes: PatternGroup[];
  transporters: PatternGroup[];
  warnings: PatternWarning[];
  proof: { withProof: WinRate; withoutProof: WinRate };
};

const SHORTAGE: readonly FindingType[] = ["shortage-over-receipt", "shortage-no-receipt", "receipt-short"];
const UNEXPLAINED: readonly FindingType[] = ["short-paid", "unpaid"];
const REPEAT = 2;

const keyOf = (label: string) => label.toLowerCase().replace(/[^a-z0-9]/g, "");
const byAmount = (a: PatternGroup, b: PatternGroup) =>
  a.amount > b.amount ? -1 : a.amount < b.amount ? 1 : a.count - b.count || (a.key < b.key ? -1 : 1);

function group(findings: readonly Finding[], labelOf: (finding: Finding) => string | null): Map<string, PatternGroup & { ids: string[] }> {
  const map = new Map<string, PatternGroup & { ids: string[] }>();
  for (const finding of findings) {
    const label = labelOf(finding);
    if (!label) continue;
    const key = keyOf(label);
    const entry = map.get(key) ?? { key, label, amount: ZERO, count: 0, ids: [] };
    entry.amount += finding.amount;
    entry.count++;
    entry.ids.push(finding.id);
    map.set(key, entry);
  }
  return map;
}

const strip = (map: Map<string, PatternGroup & { ids: string[] }>): PatternGroup[] =>
  [...map.values()].map(({ key, label, amount, count }) => ({ key, label, amount, count })).sort(byAmount);

/**
 * Where money keeps going missing: by buyer, delivery place, cause and transporter.
 * A warning needs at least two findings with the same cause in the same place, so one bad week is not a pattern.
 */
export function findPatterns(input: { report: LeakReport; dispatches: readonly DispatchFact[]; cases: readonly CaseOutcome[] }): Patterns {
  const dispatchByInvoice = new Map<string, DispatchFact>();
  for (const dispatch of input.dispatches) if (!dispatchByInvoice.has(dispatch.invoiceKey)) dispatchByInvoice.set(dispatch.invoiceKey, dispatch);
  const invoiceKeyOf = new Map(input.report.invoices.map(invoice => [invoice.invoiceNo, invoice.key]));
  const dispatchOf = (finding: Finding) => dispatchByInvoice.get(invoiceKeyOf.get(finding.invoiceNo) ?? "");
  const placeOf = (finding: Finding) => finding.place ?? dispatchOf(finding)?.place ?? null;
  const findings = input.report.findings;
  const shortages = findings.filter(f => SHORTAGE.includes(f.type));

  const warnings: PatternWarning[] = [];
  const warn = (kind: WarningKind, map: Map<string, PatternGroup & { ids: string[] }>) => {
    for (const entry of map.values()) {
      if (entry.count < REPEAT) continue;
      warnings.push({ id: `${kind}:${entry.key}`, kind, label: entry.label, count: entry.count, amount: entry.amount, findingIds: [...entry.ids].sort() });
    }
  };
  warn("place-shortage", group(shortages, placeOf));
  warn("transporter-shortage", group(shortages, f => dispatchOf(f)?.transporter ?? null));
  warn("buyer-unexplained", group(findings.filter(f => UNEXPLAINED.includes(f.type)), f => f.buyer));
  warnings.sort((a, b) => (a.amount > b.amount ? -1 : a.amount < b.amount ? 1 : a.id < b.id ? -1 : 1));

  const proofOf = (invoiceKey: string) => (dispatchByInvoice.get(invoiceKey)?.photos ?? 0) > 0;
  const proof = { withProof: { won: 0, closed: 0 }, withoutProof: { won: 0, closed: 0 } };
  for (const item of input.cases) {
    if (item.status === "open" || item.status === "sent") continue;
    const bucket = proofOf(item.invoiceKey) ? proof.withProof : proof.withoutProof;
    bucket.closed++;
    if (item.status === "accepted" || item.status === "partial") bucket.won++;
  }

  return {
    buyers: strip(group(findings, f => f.buyer ?? "Buyer not named")),
    places: strip(group(findings, placeOf)),
    causes: strip(group(findings, f => (f.category && CATEGORY_CAUSES.includes(f.type) ? CATEGORY_WORDS[f.category] : CAUSE_GROUPS[f.type]))),
    transporters: strip(group(findings, f => dispatchOf(f)?.transporter ?? null)),
    warnings,
    proof,
  };
}

const CATEGORY_CAUSES: readonly FindingType[] = ["check-cut", "cut-over-terms", "cut-not-allowed"];
const CAUSE_GROUPS: Record<FindingType, string> = {
  unpaid: "Not paid",
  "short-paid": "Paid short, no reason",
  "duplicate-cut": "Charged twice",
  "shortage-over-receipt": "Shortage",
  "shortage-no-receipt": "Shortage",
  "receipt-short": "Shortage",
  "check-cut": "Cut to check",
  "cut-over-terms": "Cut more than agreed",
  "cut-not-allowed": "Cut your terms do not allow",
  overpaid: "Paid more than billed",
  unmatched: "Not linked to an invoice",
  "tax-check": "Tax to confirm",
};

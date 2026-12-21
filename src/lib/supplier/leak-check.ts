import { digitsKey, invoiceKey, type LeakRecord, type RecordKind, type SourceRef } from "./leak-import";

const ZERO = BigInt(0);
const HUNDRED = BigInt(100);

export type CutCategory = "tax" | "penalty" | "shortage" | "damage" | "return" | "price" | "promotion" | "other";
export type FindingType =
  | "unpaid"
  | "short-paid"
  | "duplicate-cut"
  | "shortage-over-receipt"
  | "shortage-no-receipt"
  | "receipt-short"
  | "check-cut"
  | "cut-over-terms"
  | "cut-not-allowed"
  | "overpaid"
  | "unmatched";
export type Tone = "red" | "yellow";
export type InvoiceStatus = "missing" | "check" | "waiting" | "paid-right";

/** What a buyer may cut, agreed in writing. "none" means the buyer may not cut for this reason at all. */
export type Allowance = { kind: "percent"; basisPoints: number } | { kind: "none" };
export type AllowanceCategory = "penalty" | "promotion" | "price" | "damage" | "return" | "other";
export type BuyerTerms = {
  paymentTermsDays?: number;
  disputeWindowDays?: number | null;
  allowances?: Partial<Record<AllowanceCategory, Allowance>>;
};

export type LeakSettings = {
  /** The local calendar day the check runs for, YYYY-MM-DD. Passed in so results are reproducible. */
  asOf: string;
  paymentTermsDays: number;
  /** Days the buyer allows to dispute a cut or short payment. Null when unknown: no deadline is shown. */
  disputeWindowDays: number | null;
  tolerancePaise?: bigint;
  /** Agreed terms per buyer, keyed by `buyerKey(name)`. Buyers without terms use the defaults above. */
  buyerTerms?: Readonly<Record<string, BuyerTerms>>;
};

/** The numbers behind a finding, so any language can say the same thing. Amounts are exact paise. */
export type FindingFacts = {
  billed?: bigint;
  received?: bigint;
  paid?: bigint;
  cut?: bigint;
  gap?: bigint;
  allowed?: bigint;
  basisPoints?: number;
  dueDate?: string;
  reason?: string;
  note?: string;
};

export type Finding = {
  id: string;
  type: FindingType;
  tone: Tone;
  invoiceNo: string;
  buyer: string | null;
  place: string | null;
  category: CutCategory | null;
  amount: bigint;
  facts: FindingFacts;
  title: string;
  detail: string;
  action: string;
  deadline: string | null;
  daysLeft: number | null;
  daysLate: number | null;
  sources: SourceRef[];
};

export type InvoiceSummary = {
  key: string;
  invoiceNo: string;
  buyer: string | null;
  place: string | null;
  date: string;
  dueDate: string;
  billed: bigint;
  received: bigint | null;
  paid: bigint;
  cut: bigint;
  open: bigint;
  status: InvoiceStatus;
};

export type LeakTotals = {
  invoiceCount: number;
  billed: bigint;
  received: bigint;
  receivedCoverage: number;
  paid: bigint;
  cut: bigint;
  tax: bigint;
  waiting: bigint;
  red: bigint;
  yellow: bigint;
  unmatchedCut: bigint;
  unmatchedPaid: bigint;
  byStatus: Record<InvoiceStatus, number>;
};

export type BuyerSummary = { buyer: string; invoices: number; billed: bigint; red: bigint; yellow: bigint };
export type CauseSummary = { id: string; label: string; tone: Tone; amount: bigint; count: number };

export type LeakReport = {
  asOf: string;
  findings: Finding[];
  invoices: InvoiceSummary[];
  totals: LeakTotals;
  buyers: BuyerSummary[];
  causes: CauseSummary[];
  numberOnlyMatches: number;
};

const CATEGORY_RULES: [CutCategory, RegExp][] = [
  ["tax", /\btds\b|\btcs\b|\bgst\b|194[a-z]|206c|withholding|\bcess\b/],
  ["penalty", /penalt|fill.?rate|\bsla\b|\blate\b|delay|\bfines?\b|\botif\b|appointment|non.?compliance/],
  ["shortage", /short|missing|less received|qty diff|quantity diff|not received|non.?receipt/],
  ["damage", /damage|broken|leak|expir|spoil|defect|quality|rejected/],
  ["return", /return|\brtv\b|\brto\b/],
  ["price", /price|rate diff|cost diff|\bmrp\b|pricing/],
  ["promotion", /promo|scheme|display|marketing|visibility|discount|\bmdf\b|co.?op|listing|banner|campaign|offer|margin support/],
];
const REVERSAL = /revers|refund|credit(?:ed)? back|write.?back/;

/** Plain-language category for a buyer's cut reason. Unknown reasons are "other", never guessed. */
export function categorize(reason: string | null): { category: CutCategory; reversal: boolean } {
  const text = (reason ?? "").toLowerCase();
  const reversal = REVERSAL.test(text);
  const match = CATEGORY_RULES.find(([, pattern]) => pattern.test(text));
  return { category: match ? match[0] : "other", reversal };
}

/** One spelling per buyer, so "Fixture Mart Pvt. Ltd" and "FIXTURE MART PVT LTD" share terms. */
export const buyerKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

const ALLOWANCE_CATEGORIES: readonly AllowanceCategory[] = ["penalty", "promotion", "price", "damage", "return", "other"];
export const allowanceCategories = ALLOWANCE_CATEGORIES;

/** "2%" or "1.25%" from basis points. */
export function formatPercent(basisPoints: number): string {
  return `${(basisPoints / 100).toFixed(2).replace(/\.?0+$/, "")}%`;
}

function facts(values: { [K in keyof FindingFacts]?: FindingFacts[K] | null }): FindingFacts {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(values)) if (value !== null && value !== undefined && value !== "") out[key] = value;
  return out as FindingFacts;
}

/** ₹ with Indian digit grouping, from exact paise. */
export function formatRupees(paise: bigint): string {
  const negative = paise < ZERO;
  const abs = negative ? -paise : paise;
  const rupees = new Intl.NumberFormat("en-IN").format(abs / HUNDRED);
  const rest = abs % HUNDRED;
  return `${negative ? "−" : ""}₹${rupees}${rest === ZERO ? "" : `.${rest.toString().padStart(2, "0")}`}`;
}

/** "12 Nov 2026" from an ISO calendar day. */
export function formatDay(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][month - 1]} ${year}`;
}

const DAY = 86_400_000;
const toDays = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / DAY;
const fromDays = (days: number) => new Date(days * DAY).toISOString().slice(0, 10);
const addDays = (iso: string, days: number) => fromDays(toDays(iso) + days);
const sum = (values: bigint[]) => values.reduce((a, b) => a + b, ZERO);
const KIND_ORDER: Record<RecordKind, number> = { invoice: 0, receipt: 1, deduction: 2, payment: 3 };
const bySource = (a: SourceRef, b: SourceRef) =>
  KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || (a.file < b.file ? -1 : a.file > b.file ? 1 : 0) || a.line - b.line;
const byRecord = (a: LeakRecord, b: LeakRecord) => bySource(a.source, b.source);
const earliest = (dates: (string | null)[]) => dates.filter((d): d is string => d !== null).sort()[0] ?? null;

export const CATEGORY_WORDS: Record<CutCategory, string> = {
  tax: "Tax withheld",
  penalty: "Penalty",
  shortage: "Shortage",
  damage: "Damage",
  return: "Return",
  price: "Price difference",
  promotion: "Promotion or scheme",
  other: "Cut with unclear reason",
};

const CHECK_ACTIONS: Record<CutCategory, string> = {
  tax: "",
  penalty: "Check the penalty against your agreement and your delivery timestamps. Dispute it if the terms do not allow it.",
  promotion: "Find the signed scheme or promotion approval. If there is none, dispute the cut.",
  price: "Compare the price on the purchase order with your invoice. Dispute if you billed the agreed price.",
  damage: "Ask the buyer for photos or a damage report, and for the damaged stock back.",
  return: "Check that the returned stock actually reached your warehouse.",
  shortage: "",
  other: "Ask the buyer what this cut is for and which agreement allows it.",
};

type Cut = LeakRecord & { category: CutCategory; reversal: boolean };
type Bucket = { key: string; lines: LeakRecord[]; receipts: LeakRecord[]; cuts: Cut[]; payments: LeakRecord[] };

/**
 * Checks what was billed against what the buyer received, cut and paid.
 * Deterministic: the same records and settings always give the same report, in any input order.
 */
export function runLeakCheck(records: readonly LeakRecord[], settings: LeakSettings): LeakReport {
  const tolerance = settings.tolerancePaise ?? HUNDRED;
  const today = toDays(settings.asOf);
  const sorted = [...records].sort(byRecord);

  const buckets = new Map<string, Bucket>();
  const byDigits = new Map<string, string[]>();
  for (const record of sorted) {
    if (record.kind !== "invoice") continue;
    const key = invoiceKey(record.invoiceNo);
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { key, lines: [], receipts: [], cuts: [], payments: [] };
      buckets.set(key, bucket);
      const digits = digitsKey(record.invoiceNo);
      if (digits) byDigits.set(digits, [...(byDigits.get(digits) ?? []), key]);
    }
    bucket.lines.push(record);
  }

  const unmatched: LeakRecord[] = [];
  let numberOnlyMatches = 0;
  for (const record of sorted) {
    if (record.kind === "invoice") continue;
    let bucket = buckets.get(invoiceKey(record.invoiceNo));
    if (!bucket) {
      const candidates = byDigits.get(digitsKey(record.invoiceNo)) ?? [];
      if (digitsKey(record.invoiceNo) && candidates.length === 1) {
        bucket = buckets.get(candidates[0]);
        numberOnlyMatches++;
      }
    }
    if (!bucket) { if (record.kind !== "receipt") unmatched.push(record); continue; }
    if (record.kind === "receipt") bucket.receipts.push(record);
    else if (record.kind === "payment") bucket.payments.push(record);
    else bucket.cuts.push({ ...record, ...categorize(record.reason) });
  }

  const findings: Finding[] = [];
  const invoices: InvoiceSummary[] = [];
  let taxTotal = ZERO;
  let waitingTotal = ZERO;

  for (const bucket of [...buckets.values()].sort((a, b) => (a.key < b.key ? -1 : 1))) {
    const first = bucket.lines[0];
    const invoiceNo = first.invoiceNo;
    const buyer = bucket.lines.find(l => l.buyer)?.buyer ?? null;
    const place = [...bucket.lines, ...bucket.receipts, ...bucket.cuts].find(r => r.place)?.place ?? null;
    const terms = buyer ? settings.buyerTerms?.[buyerKey(buyer)] : undefined;
    const window = terms?.disputeWindowDays !== undefined ? terms.disputeWindowDays : settings.disputeWindowDays;
    const date = earliest(bucket.lines.map(l => l.date)) ?? settings.asOf;
    const dueDate = addDays(date, terms?.paymentTermsDays ?? settings.paymentTermsDays);
    const overdue = today > toDays(dueDate);
    const billed = sum(bucket.lines.map(l => l.amount));
    const received = bucket.receipts.length ? sum(bucket.receipts.map(r => r.amount)) : null;
    const paid = sum(bucket.payments.map(p => p.amount));
    const cutSigned = sum(bucket.cuts.map(c => (c.reversal ? -c.amount : c.amount)));
    const open = billed - paid - cutSigned;
    const lineSources = bucket.lines.map(l => l.source);
    const receiptSources = bucket.receipts.map(r => r.source);
    const paymentSources = bucket.payments.map(p => p.source);
    const firstPayment = earliest(bucket.payments.map(p => p.date));
    const own: Finding[] = [];

    const add = (f: Omit<Finding, "id" | "invoiceNo" | "buyer" | "place" | "daysLeft" | "daysLate"> & { daysLate?: number | null }, idSuffix = "") => {
      own.push({
        ...f,
        id: `${f.type}:${bucket.key}${idSuffix}`,
        invoiceNo,
        buyer,
        place,
        daysLate: f.daysLate ?? null,
        daysLeft: f.deadline ? toDays(f.deadline) - today : null,
        sources: [...f.sources].sort(bySource),
      });
    };
    const deadlineFrom = (day: string | null) => (window === null || day === null ? null : addDays(day, window));

    const kept: Cut[] = [];
    const seen = new Map<string, Cut>();
    for (const cut of [...bucket.cuts].sort((a, b) => (a.date ?? "") < (b.date ?? "") ? -1 : (a.date ?? "") > (b.date ?? "") ? 1 : byRecord(a, b))) {
      const noteKey = cut.ref ? invoiceKey(cut.ref) : "";
      const dedupeKey = noteKey
        ? `n|${noteKey}|${cut.amount}|${cut.category}|${cut.reversal}`
        : `r|${cut.date}|${cut.amount}|${(cut.reason ?? "").toLowerCase().trim()}`;
      const original = seen.get(dedupeKey);
      if (!original) { seen.set(dedupeKey, cut); kept.push(cut); continue; }
      add({
        type: "duplicate-cut", tone: "red", category: cut.category, amount: cut.amount,
        facts: facts({ cut: cut.amount, reason: cut.reason, note: cut.ref }),
        title: "Same cut charged twice",
        detail: `${cut.ref ? `Note ${cut.ref}` : "The same cut"} for ${formatRupees(cut.amount)} appears more than once against this invoice.`,
        action: "Ask the buyer to reverse the repeated cut. Send both rows as proof.",
        deadline: deadlineFrom(cut.date), sources: [original.source, cut.source],
      }, `:${cut.source.file}:${cut.source.line}`);
    }

    const net = new Map<CutCategory, bigint>();
    for (const cut of kept) net.set(cut.category, (net.get(cut.category) ?? ZERO) + (cut.reversal ? -cut.amount : cut.amount));
    const cutsOf = (category: CutCategory) => kept.filter(c => c.category === category);
    taxTotal += net.get("tax") ?? ZERO;

    const shortage = net.get("shortage") ?? ZERO;
    const shortageCuts = cutsOf("shortage");
    const gap = received === null ? null : billed > received ? billed - received : ZERO;
    if (shortage > tolerance && gap === null) {
      add({
        type: "shortage-no-receipt", tone: "yellow", category: "shortage", amount: shortage,
        facts: facts({ billed, cut: shortage }),
        title: "Shortage cut, but no receipt to check it against",
        detail: `The buyer cut ${formatRupees(shortage)} for shortage. Add the buyer's goods receipt to see whether it matches.`,
        action: "Get the buyer's goods receipt (GRN) for this invoice and your proof of delivery.",
        deadline: deadlineFrom(earliest(shortageCuts.map(c => c.date))), sources: [...lineSources, ...shortageCuts.map(c => c.source)],
      });
    } else if (gap !== null && shortage > gap + tolerance) {
      add({
        type: "shortage-over-receipt", tone: "red", category: "shortage", amount: shortage - gap,
        facts: facts({ billed, received, cut: shortage, gap }),
        title: gap === ZERO ? "Shortage cut, but the buyer's receipt shows everything arrived" : "Shortage cut is bigger than the buyer's own receipt shows",
        detail: gap === ZERO
          ? `The buyer's own receipt shows the full ${formatRupees(billed)} arrived, but they cut ${formatRupees(shortage)} for shortage.`
          : `The buyer's own receipt is ${formatRupees(gap)} short, but they cut ${formatRupees(shortage)} for shortage.`,
        action: "Dispute the extra cut. Send the buyer's own receipt and the debit note together.",
        deadline: deadlineFrom(earliest(shortageCuts.map(c => c.date))), sources: [...lineSources, ...receiptSources, ...shortageCuts.map(c => c.source)],
      });
    }
    const uncutGap = gap !== null && gap > (shortage > ZERO ? shortage : ZERO) ? gap - (shortage > ZERO ? shortage : ZERO) : ZERO;
    if (uncutGap > tolerance) {
      add({
        type: "receipt-short", tone: "yellow", category: "shortage", amount: uncutGap,
        facts: facts({ billed, received, gap: uncutGap }),
        title: "Buyer's receipt shows goods missing",
        detail: `The buyer recorded receiving ${formatRupees(received ?? ZERO)} against an invoice of ${formatRupees(billed)}. No shortage note explains the ${formatRupees(uncutGap)} gap.`,
        action: "Check your proof of delivery now, before this becomes a cut you cannot dispute.",
        deadline: deadlineFrom(firstPayment), sources: [...lineSources, ...receiptSources, ...paymentSources],
      });
    }

    for (const category of ALLOWANCE_CATEGORIES) {
      const amount = net.get(category) ?? ZERO;
      if (amount <= tolerance) continue;
      const cuts = cutsOf(category);
      const reason = cuts[0]?.reason ?? null;
      const allowance = terms?.allowances?.[category];
      const cutDeadline = deadlineFrom(earliest(cuts.map(c => c.date)));
      const cutSources = [...lineSources, ...cuts.map(c => c.source)];
      if (allowance?.kind === "none") {
        add({
          type: "cut-not-allowed", tone: "red", category, amount,
          facts: facts({ cut: amount, reason }),
          title: `${CATEGORY_WORDS[category]} cut your terms do not allow`,
          detail: `Your terms with this buyer allow no ${CATEGORY_WORDS[category].toLowerCase()} cuts. They cut ${formatRupees(amount)}${reason ? ` for “${reason}”` : ""}.`,
          action: "Dispute the full cut. Quote your agreed terms and ask for a reversal.",
          deadline: cutDeadline, sources: cutSources,
        }, `:${category}`);
        continue;
      }
      if (allowance?.kind === "percent") {
        const allowed = (billed * BigInt(allowance.basisPoints)) / BigInt(10000);
        if (amount <= allowed + tolerance) continue;
        add({
          type: "cut-over-terms", tone: "red", category, amount: amount - allowed,
          facts: facts({ billed, cut: amount, allowed, basisPoints: allowance.basisPoints, reason }),
          title: `${CATEGORY_WORDS[category]} cut is more than agreed`,
          detail: `Your terms allow up to ${formatPercent(allowance.basisPoints)} of ${formatRupees(billed)}, which is ${formatRupees(allowed)}. The buyer cut ${formatRupees(amount)}.`,
          action: `Dispute the extra ${formatRupees(amount - allowed)}. Quote your agreed terms.`,
          deadline: cutDeadline, sources: cutSources,
        }, `:${category}`);
        continue;
      }
      add({
        type: "check-cut", tone: "yellow", category, amount,
        facts: facts({ cut: amount, reason }),
        title: `${CATEGORY_WORDS[category]} cut to check`,
        detail: `The buyer cut ${formatRupees(amount)}${cuts[0]?.reason ? ` for “${cuts[0].reason}”` : ""}.`,
        action: CHECK_ACTIONS[category],
        deadline: deadlineFrom(earliest(cuts.map(c => c.date))), sources: [...lineSources, ...cuts.map(c => c.source)],
      }, `:${category}`);
    }

    const explainedByReceipt = open > ZERO ? (open < uncutGap ? open : uncutGap) : ZERO;
    const unexplained = open - explainedByReceipt;
    let waiting = false;
    if (unexplained > tolerance) {
      if (!overdue) waiting = true;
      else if (paid <= ZERO) {
        add({
          type: "unpaid", tone: "red", category: null, amount: unexplained,
          facts: facts({ billed, gap: unexplained, dueDate }),
          title: "Not paid after the due date",
          detail: `${formatRupees(unexplained)} was due on ${formatDay(dueDate)}. No payment has been found.`,
          action: "Call or email the buyer's accounts team for a payment date. Send the invoice copy.",
          deadline: null, daysLate: today - toDays(dueDate), sources: [...lineSources, ...receiptSources, ...bucket.cuts.map(c => c.source)],
        });
      } else {
        add({
          type: "short-paid", tone: "red", category: null, amount: unexplained,
          facts: { billed, paid, cut: cutSigned, gap: unexplained, dueDate },
          title: "Paid short with no reason given",
          detail: `Billed ${formatRupees(billed)}. Paid ${formatRupees(paid)}${cutSigned ? ` and cut ${formatRupees(cutSigned)}` : ""}. Nothing explains the remaining ${formatRupees(unexplained)}.`,
          action: "Ask the buyer for the debit note or remittance advice that explains the gap.",
          deadline: deadlineFrom(firstPayment), daysLate: today - toDays(dueDate),
          sources: [...lineSources, ...receiptSources, ...bucket.cuts.map(c => c.source), ...paymentSources],
        });
      }
    } else if (open < -tolerance) {
      add({
        type: "overpaid", tone: "yellow", category: null, amount: -open,
        facts: facts({ billed, paid, cut: cutSigned, gap: -open }),
        title: "Buyer paid more than billed",
        detail: `Billed ${formatRupees(billed)}${cutSigned ? `, cut ${formatRupees(cutSigned)}` : ""}, paid ${formatRupees(paid)}. That is ${formatRupees(-open)} more than owed. The buyer may take it back from a later payment.`,
        action: "Confirm with the buyer before using this money. Record it as a credit for them.",
        deadline: null, sources: [...lineSources, ...paymentSources],
      });
    }
    if (waiting) waitingTotal += unexplained;

    const status: InvoiceStatus = own.some(f => f.tone === "red") ? "missing" : own.length ? "check" : waiting ? "waiting" : "paid-right";
    findings.push(...own);
    invoices.push({ key: bucket.key, invoiceNo, buyer, place, date, dueDate, billed, received, paid, cut: cutSigned, open, status });
  }

  for (const record of unmatched) {
    const isCut = record.kind === "deduction";
    const terms = record.buyer ? settings.buyerTerms?.[buyerKey(record.buyer)] : undefined;
    const window = terms?.disputeWindowDays !== undefined ? terms.disputeWindowDays : settings.disputeWindowDays;
    const deadline = isCut && window !== null && record.date ? addDays(record.date, window) : null;
    findings.push({
      id: `unmatched:${record.kind}:${record.source.file}:${record.source.line}`,
      type: "unmatched", tone: "yellow", invoiceNo: record.invoiceNo, buyer: record.buyer, place: record.place ?? null,
      category: isCut ? categorize(record.reason).category : null, amount: record.amount,
      facts: isCut ? facts({ cut: record.amount, reason: record.reason }) : facts({ paid: record.amount }),
      title: isCut ? "Cut against an invoice we cannot find" : "Payment we cannot link to an invoice",
      detail: isCut
        ? `The buyer cut ${formatRupees(record.amount)}${record.reason ? ` for “${record.reason}”` : ""} against “${record.invoiceNo}”, which is not in your invoice file.`
        : `${formatRupees(record.amount)} was paid against “${record.invoiceNo}”, which is not in your invoice file.`,
      action: isCut ? "Check whether this invoice is yours. If it is not, ask the buyer to reverse the cut." : "Find which invoice this payment belongs to, or add the missing invoice file.",
      deadline, daysLeft: deadline ? toDays(deadline) - today : null, daysLate: null, sources: [record.source],
    });
  }

  const TONE_ORDER: Record<Tone, number> = { red: 0, yellow: 1 };
  findings.sort((a, b) => TONE_ORDER[a.tone] - TONE_ORDER[b.tone] || (a.amount > b.amount ? -1 : a.amount < b.amount ? 1 : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const STATUS_ORDER: Record<InvoiceStatus, number> = { missing: 0, check: 1, waiting: 2, "paid-right": 3 };
  invoices.sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || (a.key < b.key ? -1 : 1));

  const toneSum = (tone: Tone) => sum(findings.filter(f => f.tone === tone).map(f => f.amount));
  const byStatus: Record<InvoiceStatus, number> = { missing: 0, check: 0, waiting: 0, "paid-right": 0 };
  for (const invoice of invoices) byStatus[invoice.status]++;
  const withReceipt = invoices.filter(i => i.received !== null);

  const totals: LeakTotals = {
    invoiceCount: invoices.length,
    billed: sum(invoices.map(i => i.billed)),
    received: sum(withReceipt.map(i => i.received ?? ZERO)),
    receivedCoverage: withReceipt.length,
    paid: sum(invoices.map(i => i.paid)),
    cut: sum(invoices.map(i => i.cut)),
    tax: taxTotal,
    waiting: waitingTotal,
    red: toneSum("red"),
    yellow: toneSum("yellow"),
    unmatchedCut: sum(unmatched.filter(r => r.kind === "deduction").map(r => r.amount)),
    unmatchedPaid: sum(unmatched.filter(r => r.kind === "payment").map(r => r.amount)),
    byStatus,
  };

  const buyerMap = new Map<string, BuyerSummary>();
  const buyerOf = (name: string | null) => {
    const label = name ?? "Buyer not named";
    let entry = buyerMap.get(label);
    if (!entry) { entry = { buyer: label, invoices: 0, billed: ZERO, red: ZERO, yellow: ZERO }; buyerMap.set(label, entry); }
    return entry;
  };
  for (const invoice of invoices) { const entry = buyerOf(invoice.buyer); entry.invoices++; entry.billed += invoice.billed; }
  for (const finding of findings) buyerOf(finding.buyer)[finding.tone] += finding.amount;
  const buyers = [...buyerMap.values()].sort((a, b) => {
    const at = a.red + a.yellow, bt = b.red + b.yellow;
    return at > bt ? -1 : at < bt ? 1 : a.buyer < b.buyer ? -1 : 1;
  });

  const causeMap = new Map<string, CauseSummary>();
  for (const finding of findings) {
    const id = finding.type === "check-cut" ? `check-cut:${finding.category}` : finding.type;
    const label = finding.type === "check-cut" ? CATEGORY_WORDS[finding.category ?? "other"] : CAUSE_LABELS[finding.type];
    const entry = causeMap.get(id) ?? { id, label, tone: finding.tone, amount: ZERO, count: 0 };
    entry.amount += finding.amount;
    entry.count++;
    causeMap.set(id, entry);
  }
  const causes = [...causeMap.values()].sort((a, b) => (a.amount > b.amount ? -1 : a.amount < b.amount ? 1 : a.id < b.id ? -1 : 1));

  return { asOf: settings.asOf, findings, invoices, totals, buyers, causes, numberOnlyMatches };
}

const CAUSE_LABELS: Record<FindingType, string> = {
  "check-cut": "Cut to check",
  "cut-over-terms": "Cut more than agreed",
  "cut-not-allowed": "Cut your terms do not allow",
  unpaid: "Not paid",
  "short-paid": "Paid short, no reason",
  "duplicate-cut": "Charged twice",
  "shortage-over-receipt": "Shortage beyond buyer's receipt",
  "shortage-no-receipt": "Shortage without receipt",
  "receipt-short": "Goods missing on receipt",
  overpaid: "Paid more than billed",
  unmatched: "Not linked to an invoice",
};

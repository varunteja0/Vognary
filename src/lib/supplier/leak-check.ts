import { digitsKey, invoiceKey, type LeakRecord, type RecordKind, type SourceRef } from "./leak-import";
import { maxWithholding, withholdingRule } from "./tax-rules";
import { buyerKey, CATEGORY_WORDS, formatDay, formatPercent, formatRupees } from "./format";

export { buyerKey, CATEGORY_WORDS, formatDay, formatPercent, formatRupees };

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
  | "tax-check"
  | "unmatched";
export type Tone = "red" | "yellow";
/** "no-data": the gap may be real, but the files cannot prove it yet. Never counted as missing money. */
export type InvoiceStatus = "missing" | "check" | "no-data" | "waiting" | "paid-right";
/** How a record reached an invoice when it did not quote the invoice number itself. */
export type LinkMethod = "po" | "grn" | "narration" | "amount" | "digits";
export type InvoiceLink = { method: LinkMethod; kind: RecordKind; amount: bigint; source: SourceRef };
/** Why an overdue gap is unverified: no payment file reaches the due date, or a credit we could not link may cover it. */
export type PendingReason = "no-payments" | "unlinked";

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
  law?: string;
  section?: string;
  /** Payments or cuts we could not link that may cover part of this gap. */
  unlinked?: bigint;
  /** Invoice numbers an unlinked record could belong to, joined for display. */
  candidates?: string;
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
  pending: PendingReason | null;
  links: InvoiceLink[];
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
  /** Overdue gaps the files cannot prove yet. Not missing, not settled. */
  unverified: bigint;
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
  /** Records linked through a PO, GRN, bank narration or a unique amount match. */
  inferredLinks: number;
  /** How far the payment records reach. With no dates at all, they are taken as current on asOf. */
  coverage: { paymentsThrough: string | null; datesMissing: boolean };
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


const ALLOWANCE_CATEGORIES: readonly AllowanceCategory[] = ["penalty", "promotion", "price", "damage", "return", "other"];
export const allowanceCategories = ALLOWANCE_CATEGORIES;


function facts(values: { [K in keyof FindingFacts]?: FindingFacts[K] | null }): FindingFacts {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(values)) if (value !== null && value !== undefined && value !== "") out[key] = value;
  return out as FindingFacts;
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
type Bucket = { key: string; lines: LeakRecord[]; receipts: LeakRecord[]; cuts: Cut[]; payments: LeakRecord[]; links: InvoiceLink[] };
type Loose = { record: LeakRecord; candidates: string[] };

/** Buyer name without "Pvt Ltd" and similar endings, so bank narrations and remittance files match invoice buyers. */
export const partyKey = (name: string) => buyerKey(name).replace(/(?:private|pvt)?(?:limited|ltd)$|llp$/, "");

const MENTION_WINDOW = 4;
const SUBSET_POOL_LIMIT = 40;
const SUBSET_NODE_BUDGET = 200_000;
const SUBSET_SOLUTION_LIMIT = 50;
const signedCut = (cut: Cut) => (cut.reversal ? -cut.amount : cut.amount);
const byDate = (a: LeakRecord, b: LeakRecord) => ((a.date ?? "") < (b.date ?? "") ? -1 : (a.date ?? "") > (b.date ?? "") ? 1 : byRecord(a, b));
const later = (a: string | null, b: string | null) => (a === null ? b : b === null || a > b ? a : b);

function listInvoices(numbers: string[]): string {
  return numbers.length <= 4 ? numbers.join(", ") : `${numbers.slice(0, 4).join(", ")} and ${numbers.length - 4} more`;
}

/**
 * Checks what was billed against what the buyer received, cut and paid.
 * Deterministic: the same records and settings always give the same report, in any input order.
 * Red means the files prove money is missing. Anything the files cannot settle stays yellow or unverified.
 */
export function runLeakCheck(records: readonly LeakRecord[], settings: LeakSettings): LeakReport {
  const tolerance = settings.tolerancePaise ?? HUNDRED;
  const today = toDays(settings.asOf);
  const sorted = [...records].sort(byRecord);

  // 1. Invoices, and the other numbers they are known by.
  const buckets = new Map<string, Bucket>();
  const byDigits = new Map<string, string[]>();
  const poAlias = new Map<string, Set<string>>();
  const grnAlias = new Map<string, Set<string>>();
  const alias = (map: Map<string, Set<string>>, text: string | null, key: string) => {
    if (!text) return;
    const k = invoiceKey(text);
    const d = digitsKey(text);
    for (const id of [k && k !== key ? `k:${k}` : "", d.length >= 3 ? `d:${d}` : ""]) {
      if (!id) continue;
      const set = map.get(id) ?? new Set<string>();
      set.add(key);
      map.set(id, set);
    }
  };
  for (const record of sorted) {
    if (record.kind !== "invoice") continue;
    const key = invoiceKey(record.invoiceNo);
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { key, lines: [], receipts: [], cuts: [], payments: [], links: [] };
      buckets.set(key, bucket);
      const digits = digitsKey(record.invoiceNo);
      if (digits) byDigits.set(digits, [...(byDigits.get(digits) ?? []), key]);
    }
    bucket.lines.push(record);
    alias(poAlias, record.ref, key);
  }
  const keys = [...buckets.keys()].sort();
  const info = new Map(keys.map(key => {
    const lines = buckets.get(key)!.lines;
    const buyer = lines.find(l => l.buyer)?.buyer ?? null;
    return [key, {
      invoiceNo: lines[0].invoiceNo,
      buyer,
      party: buyer ? partyKey(buyer) : null,
      date: earliest(lines.map(l => l.date)) ?? settings.asOf,
      billed: sum(lines.map(l => l.amount)),
    }];
  }));
  const parties = [...new Set([...info.values()].map(i => i.party).filter((p): p is string => !!p && p.length >= 4))];

  const resolve = (text: string, allowDigits: boolean): { keys: string[]; method: LinkMethod | "invoice" } | null => {
    const k = invoiceKey(text);
    if (!k) return null;
    if (buckets.has(k)) return { keys: [k], method: "invoice" };
    const po = poAlias.get(`k:${k}`);
    if (po) return { keys: [...po].sort(), method: "po" };
    const grn = grnAlias.get(`k:${k}`);
    if (grn) return { keys: [...grn].sort(), method: "grn" };
    if (!allowDigits) return null;
    const d = digitsKey(text);
    if (d.length < 3) return null;
    const own = byDigits.get(d);
    if (own) return { keys: [...own].sort(), method: "digits" };
    const poDigits = poAlias.get(`d:${d}`);
    if (poDigits) return { keys: [...poDigits].sort(), method: "po" };
    const grnDigits = grnAlias.get(`d:${d}`);
    if (grnDigits) return { keys: [...grnDigits].sort(), method: "grn" };
    return null;
  };

  /** Invoices a record names somewhere in its number, reference or narration. */
  const mentions = (record: LeakRecord): string[] => {
    const parts = [record.invoiceNo, record.ref, record.reason].filter(Boolean).join(" ").split(/[^A-Za-z0-9]+/).filter(Boolean);
    const found = new Set<string>();
    for (let i = 0; i < parts.length; i++) {
      let joined = "";
      for (let j = i; j < Math.min(parts.length, i + MENTION_WINDOW); j++) {
        joined += parts[j].toUpperCase();
        if (joined.length < 3 || !/\d/.test(joined)) continue;
        if (buckets.has(joined)) found.add(joined);
        const po = poAlias.get(`k:${joined}`);
        if (po?.size === 1) found.add([...po][0]);
      }
      if (/^\d{4,}$/.test(parts[i])) {
        const own = byDigits.get(digitsKey(parts[i]));
        if (own?.length === 1) found.add(own[0]);
      }
    }
    return [...found].sort();
  };

  const partiesOf = (record: LeakRecord): string[] | null => {
    if (record.buyer) {
      const party = partyKey(record.buyer);
      return party ? [party] : null;
    }
    if (record.kind !== "payment") return null;
    const text = buyerKey([record.invoiceNo, record.ref, record.reason].filter(Boolean).join(" "));
    const hits = parties.filter(party => text.includes(party));
    return hits.length ? hits : null;
  };
  const notAfter = (key: string, day: string | null) => day === null || info.get(key)!.date <= day;
  const partyKeys = (record: LeakRecord) => {
    const named = partiesOf(record);
    return named ? keys.filter(key => named.includes(info.get(key)!.party ?? "") && notAfter(key, record.date)) : null;
  };

  // 2. Link every other record to its invoice.
  let numberOnlyMatches = 0;
  let inferredLinks = 0;
  const loose: Loose[] = [];
  const loosePayments: { record: LeakRecord; within: string[] | null }[] = [];
  const looseCuts: LeakRecord[] = [];
  const link = (record: LeakRecord, key: string, method: LinkMethod | "invoice", amount = record.amount) => {
    const bucket = buckets.get(key)!;
    const part = amount === record.amount ? record : { ...record, amount };
    if (record.kind === "receipt") {
      bucket.receipts.push(part);
      alias(grnAlias, record.ref, key);
    } else if (record.kind === "payment") bucket.payments.push(part);
    else bucket.cuts.push({ ...part, ...categorize(record.reason) });
    if (method !== "invoice") bucket.links.push({ method, kind: record.kind, amount, source: record.source });
  };
  const counted = (method: LinkMethod | "invoice") => {
    if (method === "digits") numberOnlyMatches++;
    else if (method !== "invoice") inferredLinks++;
  };
  for (const record of sorted) {
    if (record.kind === "invoice") continue;
    const hit = resolve(record.invoiceNo, true) ?? (record.ref ? resolve(record.ref, false) : null);
    if (hit?.keys.length === 1) {
      link(record, hit.keys[0], hit.method);
      counted(hit.method);
    } else if (record.kind === "receipt") continue;
    else if (record.kind === "payment") loosePayments.push({ record, within: hit ? hit.keys : null });
    else if (hit) loose.push({ record, candidates: hit.keys });
    else looseCuts.push(record);
  }

  for (const record of looseCuts) {
    const found = mentions(record);
    if (found.length === 1) {
      link(record, found[0], "narration");
      inferredLinks++;
    } else loose.push({ record, candidates: found.length ? found : partyKeys(record) ?? [] });
  }

  // 3. Payments that name no single invoice: split them only when the amount leaves exactly one answer.
  const remaining = (key: string) => {
    const bucket = buckets.get(key)!;
    return info.get(key)!.billed - sum(bucket.payments.map(p => p.amount)) - sum(bucket.cuts.map(signedCut));
  };
  const room = (key: string, rem: bigint) => maxWithholding(rem, info.get(key)!.date);
  const allocate = (record: LeakRecord, chosen: string[], method: LinkMethod) => {
    const rems = chosen.map(remaining);
    const total = sum(rems);
    const taxRoom = sum(chosen.map((key, i) => room(key, rems[i])));
    if (record.amount > total + tolerance || record.amount < total - taxRoom - tolerance) return false;
    const shortfall = total - record.amount;
    let left = record.amount;
    chosen.forEach((key, i) => {
      const share = i === chosen.length - 1 ? left : rems[i] - (shortfall > ZERO ? (shortfall * rems[i]) / total : ZERO);
      left -= share;
      link(record, key, method, share);
    });
    return true;
  };
  const subsets = (pool: string[], amount: bigint): { solutions: string[][]; complete: boolean } => {
    const items = pool.map(key => {
      const rem = remaining(key);
      return { key, rem, net: rem - room(key, rem) };
    }).sort((a, b) => (a.rem > b.rem ? -1 : a.rem < b.rem ? 1 : a.key < b.key ? -1 : 1));
    if (items.length > SUBSET_POOL_LIMIT) return { solutions: [], complete: false };
    const reach: bigint[] = new Array(items.length + 1).fill(ZERO);
    for (let i = items.length - 1; i >= 0; i--) reach[i] = reach[i + 1] + items[i].rem;
    const solutions: string[][] = [];
    const chosen: string[] = [];
    let nodes = 0;
    let complete = true;
    const walk = (from: number, total: bigint, net: bigint) => {
      if (!complete) return;
      if (++nodes > SUBSET_NODE_BUDGET) { complete = false; return; }
      if (chosen.length && amount <= total + tolerance && amount >= net - tolerance) {
        solutions.push([...chosen].sort());
        if (solutions.length > SUBSET_SOLUTION_LIMIT) { complete = false; return; }
      }
      for (let j = from; j < items.length; j++) {
        if (total + reach[j] + tolerance < amount) break;
        if (net + items[j].net - tolerance > amount) continue;
        chosen.push(items[j].key);
        walk(j + 1, total + items[j].rem, net + items[j].net);
        chosen.pop();
      }
    };
    walk(0, ZERO, ZERO);
    return { solutions, complete };
  };
  for (const { record, within } of [...loosePayments].sort((a, b) => byDate(a.record, b.record))) {
    if (!within) {
      const found = mentions(record);
      if (found.length === 1) {
        link(record, found[0], "narration");
        inferredLinks++;
        continue;
      }
      if (found.length > 1) {
        if (allocate(record, found, "narration")) inferredLinks++;
        else loose.push({ record, candidates: found });
        continue;
      }
    }
    const scope = within ?? partyKeys(record) ?? keys;
    const pool = scope.filter(key => remaining(key) > tolerance && notAfter(key, record.date));
    const { solutions, complete } = subsets(pool, record.amount);
    if (complete && solutions.length === 1 && allocate(record, solutions[0], "amount")) {
      inferredLinks++;
      continue;
    }
    const union = [...new Set(solutions.flat())].sort();
    loose.push({ record, candidates: union.length ? union : within ?? partyKeys(record) ?? [] });
  }

  // 4. Credits we could not link lower what an invoice can provably be missing, never below zero.
  const shield = new Map<string, bigint>();
  for (const { record, candidates } of loose) for (const key of candidates) shield.set(key, (shield.get(key) ?? ZERO) + record.amount);

  let globalThrough: string | null = null;
  const partyThrough = new Map<string, string>();
  let paymentsThrough: string | null = null;
  const payments = sorted.filter(record => record.kind === "payment");
  const datesMissing = payments.length > 0 && payments.every(record => !record.date);
  for (const record of payments) {
    const date = datesMissing ? settings.asOf : record.date;
    if (!date) continue;
    paymentsThrough = later(paymentsThrough, date);
    const party = record.buyer ? partyKey(record.buyer) : "";
    if (party) partyThrough.set(party, later(partyThrough.get(party) ?? null, date)!);
    else globalThrough = later(globalThrough, date);
  }
  const coveredThrough = (party: string | null) => (party ? later(globalThrough, partyThrough.get(party) ?? null) : paymentsThrough);

  const findings: Finding[] = [];
  const invoices: InvoiceSummary[] = [];
  let taxTotal = ZERO;
  let waitingTotal = ZERO;
  let unverifiedTotal = ZERO;

  for (const key of keys) {
    const bucket = buckets.get(key)!;
    const { invoiceNo, buyer, party, date, billed } = info.get(key)!;
    const place = [...bucket.lines, ...bucket.receipts, ...bucket.cuts].find(r => r.place)?.place ?? null;
    const terms = buyer ? settings.buyerTerms?.[buyerKey(buyer)] : undefined;
    const window = terms?.disputeWindowDays !== undefined ? terms.disputeWindowDays : settings.disputeWindowDays;
    const dueDate = addDays(date, terms?.paymentTermsDays ?? settings.paymentTermsDays);
    const overdue = today > toDays(dueDate);
    const received = bucket.receipts.length ? sum(bucket.receipts.map(r => r.amount)) : null;
    const paid = sum(bucket.payments.map(p => p.amount));
    const cutSigned = sum(bucket.cuts.map(signedCut));
    const open = billed - paid - cutSigned;
    const lineSources = bucket.lines.map(l => l.source);
    const receiptSources = bucket.receipts.map(r => r.source);
    const paymentSources = bucket.payments.map(p => p.source);
    const firstPayment = earliest(bucket.payments.map(p => p.date));
    const rule = withholdingRule(date);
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
        sources: [...new Map(f.sources.map(source => [`${source.kind}|${source.file}|${source.line}`, source])).values()].sort(bySource),
      });
    };
    const deadlineFrom = (day: string | null) => (window === null || day === null ? null : addDays(day, window));

    const kept: Cut[] = [];
    const seen = new Map<string, Cut>();
    for (const cut of [...bucket.cuts].sort(byDate)) {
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
    for (const cut of kept) net.set(cut.category, (net.get(cut.category) ?? ZERO) + signedCut(cut));
    const cutsOf = (category: CutCategory) => kept.filter(c => c.category === category);
    const taxNet = net.get("tax") ?? ZERO;
    taxTotal += taxNet;

    const usualTax = maxWithholding(billed, date);
    if (rule && taxNet > usualTax + tolerance) {
      const taxCuts = cutsOf("tax");
      add({
        type: "tax-check", tone: "yellow", category: "tax", amount: taxNet - usualTax,
        facts: facts({ billed, cut: taxNet, allowed: usualTax, basisPoints: rule.basisPoints, law: rule.law, section: rule.section, reason: taxCuts[0]?.reason }),
        title: "Tax cut is more than usual on goods",
        detail: `The buyer cut ${formatRupees(taxNet)} as tax. On goods, buyers usually withhold ${formatPercent(rule.basisPoints)} under section ${rule.section} of the ${rule.law}, which is ${formatRupees(usualTax)} here. The extra ${formatRupees(taxNet - usualTax)} needs a reason.`,
        action: "Ask the buyer which section they deducted under, and for the TDS certificate. Check your Form 26AS or AIS before disputing.",
        deadline: null, sources: [...lineSources, ...taxCuts.map(c => c.source)],
      }, ":excess");
    }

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
    const taxRoom = usualTax > (taxNet > ZERO ? taxNet : ZERO) ? usualTax - (taxNet > ZERO ? taxNet : ZERO) : ZERO;
    const through = coveredThrough(party);
    const unlinked = shield.get(key) ?? ZERO;
    let waiting = false;
    let pending: PendingReason | null = null;
    if (unexplained > tolerance) {
      if (rule && paid > ZERO && unexplained <= taxRoom + tolerance) {
        add({
          type: "tax-check", tone: "yellow", category: "tax", amount: unexplained,
          facts: facts({ billed, paid, gap: unexplained, allowed: usualTax, basisPoints: rule.basisPoints, law: rule.law, section: rule.section }),
          title: "Probably tax withheld (TDS)",
          detail: `Billed ${formatRupees(billed)}, paid ${formatRupees(paid)}. The ${formatRupees(unexplained)} difference fits the ${formatPercent(rule.basisPoints)} buyers withhold on goods under section ${rule.section} of the ${rule.law}. It is not counted as missing.`,
          action: "Check that it shows in your Form 26AS or AIS. If it does not, ask the buyer for the TDS certificate.",
          deadline: null, sources: [...lineSources, ...paymentSources],
        });
      } else if (!overdue) waiting = true;
      else if (through === null || through < dueDate) pending = "no-payments";
      else if (unexplained - unlinked <= tolerance) pending = "unlinked";
      else {
        const provable = unexplained - unlinked;
        const caveat = unlinked > ZERO
          ? ` ${formatRupees(unlinked)} in payments or cuts we could not link might cover part of it, so only ${formatRupees(provable)} is counted.`
          : "";
        if (paid <= ZERO) {
          add({
            type: "unpaid", tone: "red", category: null, amount: provable,
            facts: facts({ billed, gap: unexplained, dueDate, unlinked: unlinked > ZERO ? unlinked : null }),
            title: "Not paid after the due date",
            detail: `${formatRupees(unexplained)} was due on ${formatDay(dueDate)}. No payment has been found.${caveat}`,
            action: "Call or email the buyer's accounts team for a payment date. Send the invoice copy.",
            deadline: null, daysLate: today - toDays(dueDate), sources: [...lineSources, ...receiptSources, ...bucket.cuts.map(c => c.source)],
          });
        } else {
          add({
            type: "short-paid", tone: "red", category: null, amount: provable,
            facts: facts({ billed, paid, cut: cutSigned, gap: unexplained, dueDate, unlinked: unlinked > ZERO ? unlinked : null }),
            title: "Paid short with no reason given",
            detail: `Billed ${formatRupees(billed)}. Paid ${formatRupees(paid)}${cutSigned ? ` and cut ${formatRupees(cutSigned)}` : ""}. Nothing explains the remaining ${formatRupees(unexplained)}.${caveat}`,
            action: "Ask the buyer for the debit note or remittance advice that explains the gap.",
            deadline: deadlineFrom(firstPayment), daysLate: today - toDays(dueDate),
            sources: [...lineSources, ...receiptSources, ...bucket.cuts.map(c => c.source), ...paymentSources],
          });
        }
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
    if (pending) unverifiedTotal += unexplained;

    const status: InvoiceStatus = own.some(f => f.tone === "red") ? "missing" : own.length ? "check" : pending ? "no-data" : waiting ? "waiting" : "paid-right";
    findings.push(...own);
    const links = [...bucket.links].sort((a, b) => bySource(a.source, b.source));
    invoices.push({ key: bucket.key, invoiceNo, buyer, place, date, dueDate, billed, received, paid, cut: cutSigned, open, status, pending, links });
  }

  for (const { record, candidates } of [...loose].sort((a, b) => byRecord(a.record, b.record))) {
    const isCut = record.kind === "deduction";
    const terms = record.buyer ? settings.buyerTerms?.[buyerKey(record.buyer)] : undefined;
    const window = terms?.disputeWindowDays !== undefined ? terms.disputeWindowDays : settings.disputeWindowDays;
    const deadline = isCut && window !== null && record.date ? addDays(record.date, window) : null;
    const names = candidates.map(key => info.get(key)!.invoiceNo);
    const could = names.length ? listInvoices(names) : null;
    const tail = could ? ` It could belong to ${could}. Until it is linked, ${formatRupees(record.amount)} less is counted as missing on each of them.` : "";
    findings.push({
      id: `unmatched:${record.kind}:${record.source.file}:${record.source.line}`,
      type: "unmatched", tone: "yellow", invoiceNo: record.invoiceNo, buyer: record.buyer, place: record.place ?? null,
      category: isCut ? categorize(record.reason).category : null, amount: record.amount,
      facts: isCut ? facts({ cut: record.amount, reason: record.reason, candidates: could }) : facts({ paid: record.amount, candidates: could }),
      title: isCut ? "Cut against an invoice we cannot find" : "Payment we cannot link to an invoice",
      detail: isCut
        ? `The buyer cut ${formatRupees(record.amount)}${record.reason ? ` for “${record.reason}”` : ""} quoting “${record.invoiceNo}”, which is not an invoice in your file.${tail}`
        : `${formatRupees(record.amount)} came in with reference “${record.invoiceNo}”, which is not an invoice in your file.${tail}`,
      action: could
        ? "Ask the buyer for the remittance advice or debit note that lists the invoice numbers, and add it to your files."
        : isCut ? "Check whether this invoice is yours. If it is not, ask the buyer to reverse the cut." : "Find which invoice this payment belongs to, or add the missing invoice file.",
      deadline, daysLeft: deadline ? toDays(deadline) - today : null, daysLate: null, sources: [record.source],
    });
  }

  const TONE_ORDER: Record<Tone, number> = { red: 0, yellow: 1 };
  findings.sort((a, b) => TONE_ORDER[a.tone] - TONE_ORDER[b.tone] || (a.amount > b.amount ? -1 : a.amount < b.amount ? 1 : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const STATUS_ORDER: Record<InvoiceStatus, number> = { missing: 0, check: 1, "no-data": 2, waiting: 3, "paid-right": 4 };
  invoices.sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || (a.key < b.key ? -1 : 1));

  const toneSum = (tone: Tone) => sum(findings.filter(f => f.tone === tone).map(f => f.amount));
  const byStatus: Record<InvoiceStatus, number> = { missing: 0, check: 0, "no-data": 0, waiting: 0, "paid-right": 0 };
  for (const invoice of invoices) byStatus[invoice.status]++;
  const withReceipt = invoices.filter(i => i.received !== null);
  const looseOf = (kind: RecordKind) => sum(loose.filter(l => l.record.kind === kind).map(l => l.record.amount));

  const totals: LeakTotals = {
    invoiceCount: invoices.length,
    billed: sum(invoices.map(i => i.billed)),
    received: sum(withReceipt.map(i => i.received ?? ZERO)),
    receivedCoverage: withReceipt.length,
    paid: sum(invoices.map(i => i.paid)),
    cut: sum(invoices.map(i => i.cut)),
    tax: taxTotal,
    waiting: waitingTotal,
    unverified: unverifiedTotal,
    red: toneSum("red"),
    yellow: toneSum("yellow"),
    unmatchedCut: looseOf("deduction"),
    unmatchedPaid: looseOf("payment"),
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

  return { asOf: settings.asOf, findings, invoices, totals, buyers, causes, numberOnlyMatches, inferredLinks, coverage: { paymentsThrough, datesMissing } };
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
  "tax-check": "Tax to confirm",
  unmatched: "Not linked to an invoice",
};

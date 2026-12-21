import type { Sheet } from "./sheet";

const ZERO = BigInt(0);
const HUNDRED = BigInt(100);

export type RecordKind = "invoice" | "receipt" | "deduction" | "payment";
export type FieldKey = "invoiceNo" | "amount" | "date" | "buyer" | "reason" | "ref" | "place";
export type ColumnMapping = Partial<Record<FieldKey, number>>;
/** `line` is the spreadsheet row number, so a person can open the file and find the row. */
export type SourceRef = { kind: RecordKind; file: string; line: number };

/** One cited row. Amounts are exact paise; cuts are stored as positive amounts. */
export type LeakRecord = {
  kind: RecordKind;
  invoiceNo: string;
  amount: bigint;
  date: string | null;
  buyer: string | null;
  reason: string | null;
  ref: string | null;
  /** Delivery place: DC, warehouse, store or fulfilment centre. Optional in every file. */
  place?: string | null;
  source: SourceRef;
};

export type RejectedRow = { line: number; reason: string };
/** `skipped` counts bank-statement rows with no deposit (withdrawals), which are not payments and not errors. */
export type ImportResult = { records: LeakRecord[]; rejected: RejectedRow[]; skipped: number };

export const RECORD_KINDS: readonly RecordKind[] = ["invoice", "receipt", "deduction", "payment"];

export const KIND_FIELDS: Record<RecordKind, readonly FieldKey[]> = {
  invoice: ["invoiceNo", "amount", "date", "buyer", "ref", "place"],
  receipt: ["invoiceNo", "amount", "date", "buyer", "ref", "place"],
  deduction: ["invoiceNo", "amount", "date", "reason", "ref", "buyer", "place"],
  payment: ["invoiceNo", "amount", "date", "ref", "buyer", "reason"],
};

export const REQUIRED_FIELDS: Record<RecordKind, readonly FieldKey[]> = {
  invoice: ["invoiceNo", "amount", "date"],
  receipt: ["invoiceNo", "amount"],
  deduction: ["invoiceNo", "amount"],
  payment: ["amount"],
};

export const FIELD_LABELS: Record<RecordKind, Record<FieldKey, string>> = {
  invoice: { invoiceNo: "Invoice number", amount: "Invoice amount", date: "Invoice date", buyer: "Buyer", reason: "Reason", ref: "PO number", place: "Ship-to place" },
  receipt: { invoiceNo: "Invoice number", amount: "Value received", date: "Receipt date", buyer: "Buyer", reason: "Reason", ref: "GRN number", place: "Receiving place" },
  deduction: { invoiceNo: "Invoice number", amount: "Amount cut", date: "Date of cut", buyer: "Buyer", reason: "Reason", ref: "Debit note number", place: "Place" },
  payment: { invoiceNo: "Invoice number", amount: "Amount paid", date: "Payment date", buyer: "Buyer", reason: "Narration", ref: "UTR / reference", place: "Place" },
};

const INVOICE_NO = ["invoice no", "invoice number", "invoice num", "invoice", "inv no", "inv number", "invoice ref", "invoice reference", "invoice id", "bill no", "bill number", "voucher no", "voucher number", "vch no", "supplier invoice no", "vendor invoice no", "vendor invoice number", "reference invoice", "against invoice", "ref invoice"];
const DATE = ["date", "invoice date", "inv date", "voucher date", "vch date", "bill date", "dn date", "debit note date", "note date", "deduction date", "payment date", "value date", "txn date", "transaction date", "grn date", "receipt date", "received date", "posting date", "credit date", "settlement date", "document date", "doc date"];
const BUYER = ["buyer", "buyer name", "party", "party name", "party a/c name", "customer", "customer name", "retailer", "ledger", "ledger name", "account", "account name", "chain", "platform", "marketplace", "client"];
/** Tally registers name the party in "Particulars". */
const TALLY_BUYER = [...BUYER, "particulars"];
const PLACE = ["dc", "dc name", "dc code", "warehouse", "warehouse name", "location", "location name", "ship to", "ship to location", "ship to name", "fc", "fc code", "fc name", "fulfilment centre", "fulfillment center", "store", "store name", "store code", "delivery location", "delivery point", "depot", "destination", "site"];
const REASON = ["reason", "deduction reason", "debit reason", "reason code", "remarks", "remark", "description", "narration", "type", "deduction type", "claim type", "category", "particulars", "comments"];

const SYNONYMS: Record<RecordKind, Record<FieldKey, readonly string[]>> = {
  invoice: {
    invoiceNo: [...INVOICE_NO, "document no"],
    amount: ["amount", "invoice amount", "invoice value", "total", "total amount", "gross amount", "gross total", "bill amount", "net amount", "value", "invoice total", "grand total", "total value"],
    date: DATE, buyer: TALLY_BUYER, reason: REASON,
    place: PLACE,
    ref: ["po no", "po number", "po", "purchase order", "purchase order no", "order no", "order number", "order id"],
  },
  receipt: {
    invoiceNo: INVOICE_NO,
    amount: ["received value", "received amount", "grn value", "grn amount", "accepted value", "accepted amount", "amount received", "value received", "receipt value", "amount", "value"],
    date: DATE, buyer: BUYER, reason: REASON,
    place: PLACE,
    ref: ["grn no", "grn number", "grn", "grn id", "receipt no", "receipt number", "inward no"],
  },
  deduction: {
    invoiceNo: INVOICE_NO,
    amount: ["amount", "debit amount", "deduction amount", "deduction", "dn amount", "debit note amount", "claim amount", "deducted amount", "amount deducted", "value", "debit"],
    date: DATE, buyer: BUYER, reason: REASON,
    place: PLACE,
    ref: ["debit note no", "debit note number", "debit note", "dn no", "dn number", "note no", "claim no", "claim id", "document no", "doc no", "credit note no", "cn no"],
  },
  payment: {
    invoiceNo: INVOICE_NO,
    amount: ["amount", "amount paid", "paid amount", "payment amount", "net paid", "net amount paid", "credit amount", "credited amount", "settled amount", "payment", "amount received", "received amount", "credit", "deposit amt", "deposit amount", "deposits", "deposit", "credit amt", "cr amount", "cr amt"],
    date: DATE, buyer: BUYER,
    reason: ["narration", "transaction remarks", "remarks", "description", "transaction description", "particulars", "details"],
    place: PLACE,
    ref: ["utr", "utr no", "utr number", "reference", "reference no", "ref no", "transaction id", "txn id", "payment ref", "payment reference", "cheque no", "payment id", "bank reference", "chq ref no", "chq no", "cheque ref no", "cheque number", "ref no cheque no", "chq number"],
  },
};

export function normaliseHeader(header: string): string {
  return header.toLowerCase().replace(/\([^)]*\)/g, "").replace(/#/g, "no").replace(/[^a-z0-9]/g, "");
}

/** Suggests which column holds each field. Exact names first, then longer names contained in a header. */
export function suggestMapping(kind: RecordKind, headers: readonly string[]): ColumnMapping {
  const normalised = headers.map(normaliseHeader);
  const mapping: ColumnMapping = {};
  const used = new Set<number>();
  const fields = KIND_FIELDS[kind];
  for (const field of fields) {
    for (const synonym of SYNONYMS[kind][field].map(normaliseHeader)) {
      const index = normalised.findIndex((h, i) => !used.has(i) && h === synonym);
      if (index >= 0) { mapping[field] = index; used.add(index); break; }
    }
  }
  for (const field of fields) {
    if (mapping[field] !== undefined) continue;
    const long = SYNONYMS[kind][field].filter(s => s.includes(" ")).map(normaliseHeader).filter(s => s.length >= 6);
    for (const synonym of long) {
      const index = normalised.findIndex((h, i) => !used.has(i) && h.includes(synonym));
      if (index >= 0) { mapping[field] = index; used.add(index); break; }
    }
  }
  return mapping;
}

export function missingRequired(kind: RecordKind, mapping: ColumnMapping): FieldKey[] {
  return REQUIRED_FIELDS[kind].filter(field => mapping[field] === undefined);
}

/** Reads a rupee amount into exact paise. Returns null rather than guessing. */
export function parseRupees(text: string): bigint | null {
  let s = text.trim();
  if (!s) return null;
  let negative = false;
  if (s.startsWith("(") && s.endsWith(")")) { negative = true; s = s.slice(1, -1).trim(); }
  s = s.replace(/\/-$/, "").replace(/\s*(?:dr|cr)\.?$/i, "").trim();
  if (s.startsWith("-")) { negative = !negative; s = s.slice(1).trim(); }
  s = s.replace(/^(?:₹|rs\.?|inr)\s*/i, "");
  if (s.startsWith("-")) { negative = !negative; s = s.slice(1); }
  s = s.replace(/[\s,]/g, "");
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!match) return null;
  const paise = BigInt(match[1]) * HUNDRED + BigInt((match[2] ?? "").padEnd(2, "0"));
  return negative ? -paise : paise;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function isoDay(year: number, month: number, day: number): string | null {
  if (year < 100) year += 2000;
  if (year < 1990 || year > 2100 || month < 1 || month > 12 || day < 1) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.toISOString().slice(0, 10);
}

/** Reads a calendar day. Numeric dates are read day-first, as Indian accounting exports write them. */
export function parseDay(text: string): string | null {
  const s = text.trim().split(/[T\s](?=\d{1,2}:\d{2})/)[0].trim();
  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(s);
  if (m) return isoDay(+m[1], +m[2], +m[3]);
  m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})$/.exec(s);
  if (m) return isoDay(+m[3], +m[2], +m[1]);
  m = /^(\d{1,2})[-\s/.]*([a-z]{3,9})[-\s/.,]*(\d{4}|\d{2})$/i.exec(s);
  if (m) {
    const month = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase());
    return month < 0 ? null : isoDay(+m[3], month + 1, +m[1]);
  }
  m = /^([a-z]{3,9})[-\s.]*(\d{1,2}),?\s*(\d{4})$/i.exec(s);
  if (m) {
    const month = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase());
    return month < 0 ? null : isoDay(+m[3], month + 1, +m[2]);
  }
  return null;
}

export const invoiceKey = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const digitsKey = (value: string) => value.replace(/\D/g, "").replace(/^0+(?=\d)/, "");

const TOTAL_ROW = /^(?:grand\s*|sub\s*)?total$/i;
const clip = (value: string, max = 40) => (value.length > max ? `${value.slice(0, max)}…` : value);

/** Turns mapped spreadsheet rows into cited records. Unreadable rows are listed, never guessed. */
export function importRecords(kind: RecordKind, sheet: Sheet, mapping: ColumnMapping, file: string): ImportResult {
  const records: LeakRecord[] = [];
  const rejected: RejectedRow[] = [];
  // A bank statement has no invoice column: each deposit is a payment named by its reference or narration.
  const bankStatement = kind === "payment" && mapping.invoiceNo === undefined;
  const dateRequired = REQUIRED_FIELDS[kind].includes("date") || bankStatement;
  let skipped = 0;
  for (const row of sheet.rows) {
    const get = (field: FieldKey) => {
      const index = mapping[field];
      return index === undefined ? "" : (row.cells[index] ?? "").trim();
    };
    const reject = (reason: string) => rejected.push({ line: row.line, reason });

    if (bankStatement && !get("amount")) { skipped++; continue; }
    let invoiceNo = get("invoiceNo");
    if (kind === "payment" && !invoiceKey(invoiceNo)) invoiceNo = [get("ref"), get("reason")].find(text => invoiceKey(text)) ?? "";
    if (!invoiceKey(invoiceNo)) { reject(kind === "payment" ? "No invoice number, reference or narration" : "No invoice number"); continue; }
    if (TOTAL_ROW.test(invoiceNo)) { reject("Looks like a total row, not an invoice number"); continue; }

    const amountText = get("amount");
    const parsed = parseRupees(amountText);
    if (parsed === null) { reject(amountText ? `Could not read the amount “${clip(amountText)}”` : "No amount"); continue; }

    const dateText = get("date");
    const date = dateText ? parseDay(dateText) : null;
    if (dateText && !date) { reject(`Could not read the date “${clip(dateText)}”`); continue; }
    if (!date && dateRequired) { reject("No date"); continue; }

    let amount = parsed;
    if (kind === "invoice" && amount <= ZERO) { reject("Invoice amount must be more than zero"); continue; }
    if (kind === "receipt" && amount < ZERO) { reject("Value received cannot be negative"); continue; }
    if (kind === "deduction") {
      if (amount === ZERO) { reject("Amount cut is zero"); continue; }
      if (amount < ZERO) amount = -amount;
    }
    if (kind === "payment" && amount === ZERO) { reject("Payment amount is zero"); continue; }

    records.push({
      kind,
      invoiceNo: clip(invoiceNo, 60),
      amount,
      date,
      buyer: get("buyer") ? clip(get("buyer"), 80) : null,
      reason: get("reason") ? clip(get("reason"), 200) : null,
      ref: get("ref") ? clip(get("ref"), 60) : null,
      place: get("place") ? clip(get("place"), 80) : null,
      source: { kind, file, line: row.line },
    });
  }
  return { records, rejected, skipped };
}

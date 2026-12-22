import assert from "node:assert/strict";
import test from "node:test";
import { runLeakCheck, type LeakReport, type LeakSettings } from "../src/lib/supplier/leak-check";
import { importRecords, suggestMapping, type LeakRecord, type RecordKind } from "../src/lib/supplier/leak-import";
import { parseSheet } from "../src/lib/supplier/sheet";
import { withholdingRule } from "../src/lib/supplier/tax-rules";

// Release gate for trust: a red finding means money is provably missing. Anything ambiguous stays yellow or unverified.
// Every name and amount below is an obviously fake fixture.
const settings: LeakSettings = { asOf: "2026-12-21", paymentTermsDays: 30, disputeWindowDays: 30 };
const BUYER = "Fixture Aisle Pvt Ltd";
let line = 1;
function rec(kind: RecordKind, invoiceNo: string, rupees: number, extra: Partial<LeakRecord> = {}): LeakRecord {
  line += 1;
  return { kind, invoiceNo, amount: BigInt(Math.round(rupees * 100)), date: "2026-10-01", buyer: null, reason: null, ref: null, place: null, source: { kind, file: `${kind}.csv`, line }, ...extra };
}
const inv = (no: string, rupees: number, extra: Partial<LeakRecord> = {}) => rec("invoice", no, rupees, { buyer: BUYER, ...extra });
const pay = (no: string, rupees: number, extra: Partial<LeakRecord> = {}) => rec("payment", no, rupees, { date: "2026-12-01", ...extra });
const cut = (no: string, rupees: number, reason: string, extra: Partial<LeakRecord> = {}) => rec("deduction", no, rupees, { reason, date: "2026-11-20", ...extra });
const grn = (no: string, rupees: number, extra: Partial<LeakRecord> = {}) => rec("receipt", no, rupees, { date: "2026-10-03", ...extra });
const rupees = (paise: bigint) => Number(paise) / 100;
const red = (r: LeakReport) => rupees(r.totals.red);
const yellow = (r: LeakReport) => rupees(r.totals.yellow);
const found = (r: LeakReport) => r.findings.map(f => `${f.tone}:${f.type}:${f.invoiceNo}:${rupees(f.amount)}`).sort();
const status = (r: LeakReport, invoiceNo: string) => r.invoices.find(i => i.invoiceNo === invoiceNo)?.status;
const links = (r: LeakReport, invoiceNo: string) => r.invoices.find(i => i.invoiceNo === invoiceNo)?.links.map(l => l.method) ?? [];

test("01 the founder's chocolate order: shortage backed by the receipt is not accused, the rest is only checked", () => {
  const r = runLeakCheck([
    inv("CH-1", 1_000_000), grn("CH-1", 970_000),
    cut("CH-1", 30_000, "Shortage"), cut("CH-1", 20_000, "Promotion support"), cut("CH-1", 10_000, "Damaged"), cut("CH-1", 5_000, "Late delivery penalty"),
    pay("CH-1", 935_000),
  ], settings);
  assert.equal(red(r), 0);
  assert.equal(yellow(r), 35_000);
});

test("02 one NEFT for three invoices with no invoice numbers is split by its unique amount, not reported unpaid", () => {
  const r = runLeakCheck([
    inv("LS-A", 100_000), inv("LS-B", 200_000), inv("LS-C", 300_000),
    pay("HDFCN52026110112345", 600_000, { reason: "NEFT CR-FIXTURE AISLE PVT LTD" }),
  ], settings);
  assert.deepEqual(found(r), []);
  assert.equal(red(r) + yellow(r), 0);
  for (const no of ["LS-A", "LS-B", "LS-C"]) {
    assert.equal(status(r, no), "paid-right");
    assert.deepEqual(links(r, no), ["amount"]);
  }
});

test("03 a payment that fits two different sets of invoices stays unresolved: nothing turns red", () => {
  const r = runLeakCheck([
    inv("AM-A", 100_000), inv("AM-B", 100_000), inv("AM-C", 200_000),
    pay("UTR000111", 200_000, { reason: "NEFT FIXTURE AISLE" }),
  ], settings);
  assert.equal(red(r), 0);
  assert.deepEqual(found(r), ["yellow:unmatched:UTR000111:200000"]);
  for (const no of ["AM-A", "AM-B", "AM-C"]) assert.equal(status(r, no), "no-data");
});

test("04 invoice numbers written in the bank narration link the payment; the invoice left out is genuinely unpaid", () => {
  const r = runLeakCheck([
    inv("INV-1023", 100_000), inv("INV-1024", 200_000), inv("INV-1025", 300_000),
    pay("UTR000222", 300_000, { reason: "NEFT FIXTURE AISLE INV-1023 INV-1024" }),
  ], settings);
  assert.deepEqual(found(r), ["red:unpaid:INV-1025:300000"]);
  assert.deepEqual(links(r, "INV-1023"), ["narration"]);
  assert.equal(status(r, "INV-1024"), "paid-right");
});

test("05 a lump sum short by exactly 0.1% TDS is split, and the TDS is a tax check, never missing money", () => {
  const r = runLeakCheck([
    inv("TX-A", 200_000), inv("TX-B", 300_000),
    pay("UTR000333", 499_500, { reason: "RTGS FIXTURE AISLE" }),
  ], settings);
  assert.equal(red(r), 0);
  assert.deepEqual(found(r), ["yellow:tax-check:TX-A:200", "yellow:tax-check:TX-B:300"]);
});

test("06 TDS netted silently from one payment is a tax check, not 'paid short with no reason'", () => {
  const r = runLeakCheck([inv("TD-1", 1_000_000), pay("TD-1", 999_000)], settings);
  assert.deepEqual(found(r), ["yellow:tax-check:TD-1:1000"]);
  const f = r.findings[0];
  assert.equal(f.category, "tax");
  assert.match(f.detail, /0\.1%/);
  assert.match(f.detail, /cannot confirm/i);
  assert.doesNotMatch(f.detail, /section 393/);
  assert.equal(f.facts.section, undefined);
});

test("07 TDS shown on its own deduction row is tax withheld and raises nothing", () => {
  const r = runLeakCheck([inv("TD-2", 1_000_000), cut("TD-2", 1_000, "TDS u/s 194Q"), pay("TD-2", 999_000)], settings);
  assert.deepEqual(found(r), []);
  assert.equal(rupees(r.totals.tax), 1_000);
});

test("08 tax cut far above the usual rate on goods is flagged for checking, with the excess as the amount", () => {
  const r = runLeakCheck([inv("TD-3", 100_000), cut("TD-3", 2_000, "TDS"), pay("TD-3", 98_000)], settings);
  assert.deepEqual(found(r), ["yellow:tax-check:TD-3:1900"]);
});

test("09 a gap bigger than any TDS is still red", () => {
  const r = runLeakCheck([inv("SP-1", 1_000_000), pay("SP-1", 990_000)], settings);
  assert.deepEqual(found(r), ["red:short-paid:SP-1:10000"]);
});

test("10 the current comparison rate does not assert an unverified statutory section", () => {
  assert.equal(withholdingRule("2026-03-31")?.section, "194Q");
  assert.equal(withholdingRule("2026-03-31")?.law, "Income-tax Act, 1961");
  assert.equal(withholdingRule("2026-04-01")?.basisPoints, 10);
  assert.equal(withholdingRule("2026-04-01")?.section, undefined);
  assert.equal(withholdingRule("2021-06-30"), null);
  const old = runLeakCheck([inv("TD-4", 1_000_000, { date: "2026-02-01" }), pay("TD-4", 999_000, { date: "2026-03-20" })], settings);
  assert.match(old.findings[0].detail, /194Q/);
});

test("11 a debit note that quotes the PO number links to the invoice instead of being counted twice", () => {
  const r = runLeakCheck([
    inv("PO-INV-3", 500_000, { ref: "PO-4500012345" }),
    cut("4500012345", 25_000, "Shortage"), pay("PO-INV-3", 475_000),
  ], settings);
  assert.deepEqual(found(r), ["yellow:shortage-no-receipt:PO-INV-3:25000"]);
  assert.equal(red(r), 0);
  assert.ok(links(r, "PO-INV-3").includes("po"));
});

test("12 a PO shared by two invoices cannot say which invoice was cut, so the short pay is not accused", () => {
  const r = runLeakCheck([
    inv("SH-A", 100_000, { ref: "PO-77" }), inv("SH-B", 100_000, { ref: "PO-77" }),
    cut("PO-77", 5_000, "Late delivery penalty"), pay("SH-A", 100_000), pay("SH-B", 95_000),
  ], settings);
  assert.equal(red(r), 0);
  assert.deepEqual(found(r), ["yellow:unmatched:PO-77:5000"]);
});

test("13 a debit note that quotes the buyer's GRN number links through the receipt", () => {
  const r = runLeakCheck([
    inv("GR-1", 200_000), grn("GR-1", 200_000, { ref: "GRN-889" }),
    cut("GRN-889", 10_000, "Shortage"), pay("GR-1", 190_000),
  ], settings);
  assert.deepEqual(found(r), ["red:shortage-over-receipt:GR-1:10000"]);
  assert.ok(links(r, "GR-1").includes("grn"));
});

test("14 no payment file at all means unknown, not unpaid", () => {
  const r = runLeakCheck([inv("ND-1", 200_000)], settings);
  assert.deepEqual(found(r), []);
  assert.equal(status(r, "ND-1"), "no-data");
  assert.equal(rupees(r.totals.unverified), 200_000);
  assert.equal(r.coverage.paymentsThrough, null);
});

test("15 a payment file that stops before the due date cannot prove non-payment", () => {
  const r = runLeakCheck([
    inv("CV-1", 100_000, { date: "2026-09-01" }), pay("CV-1", 100_000, { date: "2026-10-20" }),
    inv("CV-2", 50_000, { date: "2026-10-25" }),
  ], settings);
  assert.deepEqual(found(r), []);
  assert.equal(status(r, "CV-2"), "no-data");
  assert.equal(r.coverage.paymentsThrough, "2026-10-20");
});

test("15b undated payments count towards a balance but cannot prove coverage", () => {
  const r = runLeakCheck([inv("XL-1", 30_000), pay("XL-1", 25_000, { date: null }), inv("XL-2", 10_000, { buyer: "Fixture Mart Ltd" })], settings);
  assert.deepEqual(found(r), []);
  assert.equal(rupees(r.totals.unverified), 15_000);
  assert.equal(status(r, "XL-1"), "no-data");
  assert.equal(status(r, "XL-2"), "no-data");
  assert.deepEqual(r.coverage, { paymentsThrough: null, datesMissing: true });
  const dated = runLeakCheck([inv("XL-3", 30_000), pay("XL-3", 25_000, { date: "2026-10-05" }), pay("XL-3", 1_000, { date: null })], settings);
  assert.deepEqual(dated.coverage, { paymentsThrough: "2026-10-05", datesMissing: false });
  assert.equal(status(dated, "XL-3"), "no-data");
});

test("16 when payments are known past the due date, a missing payment is red", () => {
  const r = runLeakCheck([inv("UP-1", 100_000), inv("UP-2", 70_000), pay("UP-2", 70_000)], settings);
  assert.deepEqual(found(r), ["red:unpaid:UP-1:100000"]);
});

test("17 a remittance file for one buyer says nothing about another buyer", () => {
  const r = runLeakCheck([
    inv("BA-1", 100_000), pay("BA-1", 100_000, { buyer: BUYER }),
    inv("BB-1", 80_000, { buyer: "Fixture Mart Ltd" }),
  ], settings);
  assert.deepEqual(found(r), []);
  assert.equal(status(r, "BB-1"), "no-data");
});

test("18 the same debit note charged twice is still red", () => {
  const r = runLeakCheck([
    inv("DU-1", 100_000), cut("DU-1", 4_000, "Shortage", { ref: "DN-9" }), cut("DU-1", 4_000, "Shortage", { ref: "DN-9" }),
    grn("DU-1", 96_000), pay("DU-1", 92_000),
  ], settings);
  assert.equal(red(r), 4_000);
  assert.ok(found(r).includes("red:duplicate-cut:DU-1:4000"));
});

test("19 two instalments by invoice number add up to paid in full", () => {
  const r = runLeakCheck([inv("IN-1", 100_000), pay("IN-1", 60_000, { date: "2026-11-01" }), pay("IN-1", 40_000)], settings);
  assert.deepEqual(found(r), []);
  assert.equal(status(r, "IN-1"), "paid-right");
});

test("20 an unknown debit note from the same buyer explains a short pay of the same size: one yellow, no red", () => {
  const r = runLeakCheck([inv("UK-1", 100_000), cut("ZZ-999", 3_000, "Display charges", { buyer: BUYER }), pay("UK-1", 97_000)], settings);
  assert.equal(red(r), 0);
  assert.deepEqual(found(r), ["yellow:unmatched:ZZ-999:3000"]);
});

test("21 an unknown debit note from a different buyer does not excuse this buyer's short pay", () => {
  const r = runLeakCheck([inv("UK-2", 100_000), cut("ZZ-998", 3_000, "Display charges", { buyer: "Fixture Mart Ltd" }), pay("UK-2", 97_000)], settings);
  assert.deepEqual(found(r), ["red:short-paid:UK-2:3000", "yellow:unmatched:ZZ-998:3000"]);
});

test("22 an HDFC statement imports deposits only, with narration and reference, past its preamble", () => {
  const text = [
    "FIXTURE TRADERS",
    "Account No :,50100000000000",
    "Statement From :,01/11/2026,To :,30/11/2026",
    "",
    "Date,Narration,Chq./Ref.No.,Value Dt,Withdrawal Amt.,Deposit Amt.,Closing Balance",
    "********,********,********,********,********,********,********",
    "01/11/26,NEFT CR-FIXTURE AISLE PVT LTD INV-1023,HDFCN52026110112345,01/11/26,,\"6,00,000.00\",\"8,00,000.00\"",
    "02/11/26,ATW-CASH WITHDRAWAL,000000000001,02/11/26,\"5,000.00\",,\"7,95,000.00\"",
  ].join("\n");
  const sheet = parseSheet(text);
  const mapping = suggestMapping("payment", sheet.headers);
  assert.equal(sheet.headers[mapping.amount!], "Deposit Amt.");
  assert.equal(sheet.headers[mapping.reason!], "Narration");
  assert.equal(sheet.headers[mapping.ref!], "Chq./Ref.No.");
  assert.equal(sheet.headers[mapping.date!], "Date");
  const result = importRecords("payment", sheet, mapping, "hdfc.csv");
  assert.deepEqual(result.rejected, []);
  assert.equal(result.skipped, 1);
  assert.equal(result.records.length, 1);
  assert.equal(result.records[0].amount, BigInt(60_000_000));
  assert.equal(result.records[0].invoiceNo, "HDFCN52026110112345");
  assert.equal(result.records[0].date, "2026-11-01");
});

test("23 an ICICI statement maps its deposit and remarks columns", () => {
  const headers = ["S No.", "Value Date", "Transaction Date", "Cheque Number", "Transaction Remarks", "Withdrawal Amount (INR )", "Deposit Amount (INR )", "Balance (INR )"];
  const mapping = suggestMapping("payment", headers);
  assert.equal(headers[mapping.amount!], "Deposit Amount (INR )");
  assert.equal(headers[mapping.reason!], "Transaction Remarks");
  assert.equal(headers[mapping.ref!], "Cheque Number");
  assert.equal(mapping.invoiceNo, undefined);
});

test("24 a Tally sales register reads Particulars as the buyer", () => {
  const headers = ["Date", "Particulars", "Voucher Type", "Voucher No.", "Value", "Gross Total"];
  const mapping = suggestMapping("invoice", headers);
  assert.equal(headers[mapping.buyer!], "Particulars");
  assert.equal(headers[mapping.invoiceNo!], "Voucher No.");
});

test("25 every paid-right invoice reconciles to the paisa, including amount-linked and TDS-cut ones", () => {
  const r = runLeakCheck([
    inv("RC-A", 123_456.78), inv("RC-B", 76_543.22), pay("UTR-RC", 200_000, { reason: "IMPS FIXTURE AISLE" }),
    inv("RC-C", 50_000), cut("RC-C", 50, "TDS"), pay("RC-C", 49_950),
  ], settings);
  assert.deepEqual(found(r), []);
  for (const i of r.invoices) {
    assert.equal(i.status, "paid-right");
    assert.equal(i.billed - i.paid - i.cut, BigInt(0), i.invoiceNo);
  }
});

import assert from "node:assert/strict";
import test from "node:test";
import { parseSheet, sheetFromRecords, SheetError } from "../src/lib/supplier/sheet";
import {
  digitsKey,
  importRecords,
  invoiceKey,
  missingRequired,
  parseDay,
  parseRupees,
  suggestMapping,
  type LeakRecord,
  type RecordKind,
} from "../src/lib/supplier/leak-import";
import { categorize, formatRupees, runLeakCheck, type LeakSettings } from "../src/lib/supplier/leak-check";
import { buildSampleFiles, sampleSettings } from "../src/lib/supplier/leak-samples";

const settings: LeakSettings = { asOf: "2026-12-21", paymentTermsDays: 30, disputeWindowDays: 30 };
let line = 1;
function rec(kind: RecordKind, invoiceNo: string, rupees: number, extra: Partial<LeakRecord> = {}): LeakRecord {
  line += 1;
  return {
    kind,
    invoiceNo,
    amount: BigInt(Math.round(rupees * 100)),
    date: "2026-10-01",
    buyer: null,
    reason: null,
    ref: null,
    source: { kind, file: `${kind}.csv`, line },
    ...extra,
  };
}
const inv = (no: string, rupees: number, extra: Partial<LeakRecord> = {}) => rec("invoice", no, rupees, { buyer: "Fixture Buyer", ...extra });
const pay = (no: string, rupees: number, extra: Partial<LeakRecord> = {}) => rec("payment", no, rupees, { date: "2026-12-01", ...extra });
const cut = (no: string, rupees: number, reason: string, extra: Partial<LeakRecord> = {}) => rec("deduction", no, rupees, { reason, date: "2026-12-05", ...extra });
const grn = (no: string, rupees: number) => rec("receipt", no, rupees, { date: null });
const types = (report: ReturnType<typeof runLeakCheck>) => report.findings.map(f => `${f.type}:${f.invoiceNo}:${f.amount}`);

test("sheet parser handles BOM, quotes, CRLF and a title line before the header", () => {
  const sheet = parseSheet("\uFEFFRemittance advice\r\nInvoice No,Amount,Note\r\nA-1,\"1,20,000\",\"two\nlines\"\r\n\r\nA-2,500,\"say \"\"hi\"\"\"\r\n");
  assert.deepEqual(sheet.headers, ["Invoice No", "Amount", "Note"]);
  assert.equal(sheet.headerLine, 2);
  assert.deepEqual(sheet.rows.map(row => row.line), [3, 5]);
  assert.deepEqual(sheet.rows[0].cells, ["A-1", "1,20,000", "two\nlines"]);
  assert.equal(sheet.rows[1].cells[2], "say \"hi\"");
});

test("sheet parser detects semicolon and tab delimiters and names blank or repeated headers", () => {
  assert.deepEqual(parseSheet("a;b;c\n1;2;3").rows[0].cells, ["1", "2", "3"]);
  const tabbed = parseSheet("Amount\t\tAmount\n1\t2\t3");
  assert.deepEqual(tabbed.headers, ["Amount", "Column 2", "Amount (2)"]);
  assert.deepEqual(sheetFromRecords([["", ""], ["x", "y"], ["1", "2"]]).rows[0], { line: 3, cells: ["1", "2"] });
});

test("sheet parser rejects empty, unterminated and oversized input with actionable codes", () => {
  const code = (fn: () => unknown) => { try { fn(); return "none"; } catch (error) { return error instanceof SheetError ? error.code : "other"; } };
  assert.equal(code(() => parseSheet(" \n\n")), "EMPTY");
  assert.equal(code(() => parseSheet("a,b\n\"open,2")), "UNCLOSED_QUOTE");
  assert.equal(code(() => parseSheet(Array.from({ length: 101 }, (_, i) => `c${i}`).join(","))), "TOO_MANY_COLUMNS");
  assert.equal(code(() => parseSheet(`a,b\n${"1,2\n".repeat(20_001)}`)), "TOO_MANY_ROWS");
  assert.equal(code(() => parseSheet(`a\n${"x".repeat(10_001)}`)), "CELL_TOO_LONG");
});

test("rupee amounts parse to exact paise and reject ambiguous text", () => {
  assert.equal(parseRupees("₹1,20,000.50"), BigInt(12000050));
  assert.equal(parseRupees("Rs. 75"), BigInt(7500));
  assert.equal(parseRupees("INR 9,35,000"), BigInt(93500000));
  assert.equal(parseRupees("(5,000)"), -BigInt(500000));
  assert.equal(parseRupees("-12.5"), -BigInt(1250));
  assert.equal(parseRupees("12.345"), null);
  assert.equal(parseRupees("abc"), null);
  assert.equal(parseRupees(""), null);
});

test("dates read as day-first Indian formats and reject impossible days", () => {
  assert.equal(parseDay("03/11/2026"), "2026-11-03");
  assert.equal(parseDay("3-Nov-2026"), "2026-11-03");
  assert.equal(parseDay("03 Nov 26"), "2026-11-03");
  assert.equal(parseDay("2026-11-03"), "2026-11-03");
  assert.equal(parseDay("03.11.2026 10:22"), "2026-11-03");
  assert.equal(parseDay("31/02/2026"), null);
  assert.equal(parseDay("next week"), null);
});

test("invoice keys tolerate punctuation and buyers that drop prefixes", () => {
  assert.equal(invoiceKey(" inv-00/12 "), "INV0012");
  assert.equal(digitsKey("INV-0012"), "12");
  assert.equal(digitsKey("ABC"), "");
});

test("column suggestions map common accounting and buyer export headers", () => {
  const invoices = suggestMapping("invoice", ["Date", "Voucher No.", "Party Name", "PO No", "Amount"]);
  assert.deepEqual(invoices, { date: 0, invoiceNo: 1, buyer: 2, ref: 3, amount: 4 });
  const cuts = suggestMapping("deduction", ["Debit Note No", "DN Date", "Invoice Ref", "Reason", "Debit Amount"]);
  assert.deepEqual(cuts, { ref: 0, date: 1, invoiceNo: 2, reason: 3, amount: 4 });
  assert.deepEqual(missingRequired("payment", { invoiceNo: 0 }), ["amount"]);
});

test("import cites spreadsheet rows, rejects unreadable rows and stores cuts as positive amounts", () => {
  const sheet = parseSheet("Invoice No,Reason,Amount,Date\nA-1,Shortage,-1200,05/12/2026\n,Total,1200,\nA-2,Promo,abc,05/12/2026\nA-3,Promo,100,someday");
  const result = importRecords("deduction", sheet, suggestMapping("deduction", sheet.headers), "cuts.csv");
  assert.equal(result.records.length, 1);
  assert.deepEqual(result.records[0].source, { kind: "deduction", file: "cuts.csv", line: 2 });
  assert.equal(result.records[0].amount, BigInt(120000));
  assert.deepEqual(result.rejected.map(r => r.line), [3, 4, 5]);
  assert.match(result.rejected[0].reason, /invoice number/i);
  assert.match(result.rejected[1].reason, /amount/i);
  assert.match(result.rejected[2].reason, /date/i);
});

test("cut reasons fall into plain categories, with reversals and tax recognised", () => {
  assert.deepEqual(categorize("Shortage reversal"), { category: "shortage", reversal: true });
  assert.deepEqual(categorize("Fill rate penalty"), { category: "penalty", reversal: false });
  assert.deepEqual(categorize("TDS u/s 194Q"), { category: "tax", reversal: false });
  assert.deepEqual(categorize("Display scheme Q3"), { category: "promotion", reversal: false });
  assert.deepEqual(categorize(null), { category: "other", reversal: false });
});

test("an invoice paid in fragments is paid right", () => {
  const report = runLeakCheck([inv("A-1", 120000), pay("A-1", 40000), pay("A-1", 50000), pay("A-1", 30000)], settings);
  assert.deepEqual(report.findings, []);
  assert.equal(report.invoices[0].status, "paid-right");
});

test("a short payment with no reason is red, cited and has a dispute deadline", () => {
  const report = runLeakCheck([inv("A-1", 300000), pay("A-1", 285000, { date: "2026-12-10" })], settings);
  const [finding] = report.findings;
  assert.equal(finding.type, "short-paid");
  assert.equal(finding.tone, "red");
  assert.equal(finding.amount, BigInt(1500000));
  assert.equal(finding.deadline, "2027-01-09");
  assert.equal(finding.daysLeft, 19);
  assert.deepEqual(finding.sources.map(s => s.kind), ["invoice", "payment"]);
});

test("a part payment before the due date waits instead of raising an alarm", () => {
  const records = [inv("A-1", 1000, { date: "2026-12-10" }), pay("A-1", 400)];
  const report = runLeakCheck(records, settings);
  assert.deepEqual(report.findings, []);
  assert.equal(report.invoices[0].status, "waiting");
  assert.equal(report.totals.waiting, BigInt(60000));
});

test("a shortage cut larger than the buyer's own receipt gap is red; a matching one is accepted", () => {
  const over = runLeakCheck([inv("A-1", 240000), grn("A-1", 240000), cut("A-1", 12000, "Shortage"), pay("A-1", 228000)], settings);
  assert.deepEqual(types(over), ["shortage-over-receipt:A-1:1200000"]);
  const fair = runLeakCheck([inv("A-2", 180000), grn("A-2", 171000), cut("A-2", 9000, "Short received"), pay("A-2", 171000)], settings);
  assert.deepEqual(fair.findings, []);
});

test("a repeated debit note is red once and is not counted again as a shortage", () => {
  const report = runLeakCheck([
    inv("A-1", 200000), grn("A-1", 192000),
    cut("A-1", 8000, "Shortage", { ref: "DN-504" }), cut("A-1", 8000, "Shortage", { ref: "dn 504" }),
    pay("A-1", 184000),
  ], settings);
  assert.deepEqual(types(report), ["duplicate-cut:A-1:800000"]);
  assert.equal(report.findings[0].sources.length, 2);
});

test("goods missing on the buyer's receipt are flagged before the buyer cuts them", () => {
  const report = runLeakCheck([inv("A-1", 90000), grn("A-1", 84000), pay("A-1", 90000)], settings);
  assert.deepEqual(types(report), ["receipt-short:A-1:600000"]);
  assert.equal(report.findings[0].tone, "yellow");
  const withheld = runLeakCheck([inv("A-2", 90000), grn("A-2", 84000), pay("A-2", 84000)], settings);
  assert.deepEqual(types(withheld), ["receipt-short:A-2:600000"]);
});

test("a cut without the buyer's receipt asks for it", () => {
  const report = runLeakCheck([inv("A-1", 1000), cut("A-1", 100, "Shortage"), pay("A-1", 900)], settings);
  assert.deepEqual(types(report), ["shortage-no-receipt:A-1:10000"]);
});

test("penalties and promotions need checking; tax and fully reversed cuts do not", () => {
  const report = runLeakCheck([
    inv("A-1", 150000), cut("A-1", 3000, "Fill rate penalty"), pay("A-1", 147000),
    inv("A-2", 75000), cut("A-2", 75, "TDS u/s 194Q"), pay("A-2", 74925),
    inv("A-3", 190000), cut("A-3", 9500, "Late delivery penalty"), cut("A-3", 9500, "Late delivery penalty reversal"), pay("A-3", 190000),
  ], settings);
  assert.deepEqual(types(report), ["check-cut:A-1:300000"]);
  assert.equal(report.findings[0].category, "penalty");
  assert.equal(report.totals.tax, BigInt(7500));
});

test("unpaid invoices turn red only after the payment terms", () => {
  const records = [inv("A-1", 140000, { date: "2026-10-12" }), inv("A-2", 110000, { date: "2026-12-01" }), inv("Z-1", 100), pay("Z-1", 100, { date: "2026-12-20" })];
  const report = runLeakCheck(records, settings);
  assert.deepEqual(types(report), ["unpaid:A-1:14000000"]);
  assert.equal(report.findings[0].daysLate, 40);
  assert.equal(report.invoices.find(i => i.invoiceNo === "A-2")?.status, "waiting");
  assert.deepEqual(runLeakCheck(records, { ...settings, paymentTermsDays: 90 }).findings, []);
});

test("overpayments, unmatched records and number-only matches are surfaced", () => {
  const report = runLeakCheck([
    inv("MA-105", 130000), pay("MA-105", 134000),
    inv("MA-101", 250000), pay("101", 250000),
    cut("MA-199", 5000, "Listing fee"),
  ], settings);
  assert.deepEqual(types(report).sort(), ["overpaid:MA-105:400000", "unmatched:MA-199:500000"]);
  assert.equal(report.numberOnlyMatches, 1);
  assert.equal(report.invoices.find(i => i.invoiceNo === "MA-101")?.status, "paid-right");
});

test("deadlines follow the dispute window and close when it has passed", () => {
  const records = [inv("A-1", 1000), cut("A-1", 100, "Penalty", { date: "2026-11-01" }), pay("A-1", 900)];
  assert.equal(runLeakCheck(records, settings).findings[0].daysLeft, -20);
  assert.equal(runLeakCheck(records, { ...settings, disputeWindowDays: null }).findings[0].deadline, null);
});

test("totals reconcile exactly and do not depend on input order", () => {
  const records = [
    inv("A-1", 240000), grn("A-1", 240000), cut("A-1", 12000, "Shortage", { ref: "N1" }), cut("A-1", 12000, "Shortage", { ref: "N1" }), pay("A-1", 216000),
    inv("A-2", 300000), pay("A-2", 285000), inv("A-3", 1000), pay("A-3", 1200), cut("Z-9", 50, "Fee"),
  ];
  const report = runLeakCheck(records, settings);
  const sum = (values: bigint[]) => values.reduce((a, b) => a + b, BigInt(0));
  const { totals, invoices, findings } = report;
  assert.equal(totals.billed - totals.paid, totals.cut + sum(invoices.map(i => i.open)));
  assert.equal(totals.red, sum(findings.filter(f => f.tone === "red").map(f => f.amount)));
  assert.equal(totals.yellow, sum(findings.filter(f => f.tone === "yellow").map(f => f.amount)));
  const reversed = runLeakCheck([...records].reverse(), settings);
  assert.deepEqual(reversed.findings.map(f => f.id), findings.map(f => f.id));
  assert.deepEqual(reversed.totals, totals);
});

test("rupees render with Indian grouping", () => {
  assert.equal(formatRupees(BigInt(93500000)), "₹9,35,000");
  assert.equal(formatRupees(BigInt(123450)), "₹1,234.50");
  assert.equal(formatRupees(-BigInt(400000)), "−₹4,000");
});

test("the synthetic sample files tell the expected story end to end", () => {
  const asOf = "2027-01-15";
  const records: LeakRecord[] = [];
  let rejected = 0;
  for (const file of buildSampleFiles(asOf)) {
    const sheet = parseSheet(file.text);
    const mapping = suggestMapping(file.kind, sheet.headers);
    assert.deepEqual(missingRequired(file.kind, mapping), [], `${file.name} maps automatically`);
    const result = importRecords(file.kind, sheet, mapping, file.name);
    records.push(...result.records);
    rejected += result.rejected.length;
  }
  const report = runLeakCheck(records, { asOf, ...sampleSettings });
  assert.equal(rejected, 1);
  assert.equal(report.totals.invoiceCount, 16);
  assert.equal(formatRupees(report.totals.billed), "₹27,65,000");
  // MA-104's ₹1,40,000 gap shares a buyer with the unexplained ₹5,000 MA-199 cut, so only ₹1,35,000 is provably missing.
  assert.equal(formatRupees(report.totals.red), "₹1,70,000");
  assert.equal(formatRupees(report.totals.yellow), "₹33,800");
  assert.deepEqual(report.totals.byStatus, { missing: 4, check: 5, "no-data": 0, waiting: 1, "paid-right": 6 });
  assert.equal(report.totals.unverified, BigInt(0));
  assert.equal(report.numberOnlyMatches, 1);
  assert.ok(report.findings.every(f => f.daysLeft === null || f.daysLeft > 0), "sample deadlines stay open");
});

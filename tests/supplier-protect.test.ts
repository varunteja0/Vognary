import assert from "node:assert/strict";
import test from "node:test";
import { importRecords, suggestMapping, type LeakRecord, type RecordKind } from "../src/lib/supplier/leak-import";
import { sheetFromRecords } from "../src/lib/supplier/sheet";
import { buyerKey, runLeakCheck, type LeakSettings } from "../src/lib/supplier/leak-check";
import { unionSources } from "../src/lib/supplier/sources";
import { measureRecovery } from "../src/lib/supplier/recovery";
import { draftDispute } from "../src/lib/supplier/dispute";
import { buildDigest } from "../src/lib/supplier/digest";
import { findPatterns } from "../src/lib/supplier/patterns";
import { decodeTextBytes, parseTallyXml } from "../src/lib/supplier/tally-xml";
import { findingText, UI_TEXT } from "../src/lib/supplier/i18n";

const settings: LeakSettings = { asOf: "2026-12-21", paymentTermsDays: 30, disputeWindowDays: 30 };
let line = 1;
function rec(kind: RecordKind, invoiceNo: string, rupees: number, extra: Partial<LeakRecord> = {}): LeakRecord {
  line += 1;
  return {
    kind, invoiceNo, amount: BigInt(Math.round(rupees * 100)), date: "2026-10-01",
    buyer: null, reason: null, ref: null, place: null, source: { kind, file: `${kind}.csv`, line }, ...extra,
  };
}
const inv = (no: string, rupees: number, extra: Partial<LeakRecord> = {}) => rec("invoice", no, rupees, { buyer: "Fixture Mart", ...extra });
const pay = (no: string, rupees: number, extra: Partial<LeakRecord> = {}) => rec("payment", no, rupees, { date: "2026-12-01", ...extra });
const cut = (no: string, rupees: number, reason: string, extra: Partial<LeakRecord> = {}) => rec("deduction", no, rupees, { reason, date: "2026-12-05", ...extra });
const grn = (no: string, rupees: number, extra: Partial<LeakRecord> = {}) => rec("receipt", no, rupees, { date: null, ...extra });

test("place columns are recognised and carried onto records and findings", () => {
  const sheet = sheetFromRecords([["GRN No", "Invoice No", "Received Value", "DC Name"], ["G-1", "F-1", "900", "DC Fixture North"]]);
  const mapping = suggestMapping("receipt", sheet.headers);
  assert.equal(mapping.place, 3);
  const { records } = importRecords("receipt", sheet, mapping, "grn.csv");
  assert.equal(records[0].place, "DC Fixture North");
  const report = runLeakCheck([inv("F-1", 1000), { ...records[0] }, pay("F-1", 900)], settings);
  const finding = report.findings.find(f => f.type === "receipt-short");
  assert.equal(finding?.place, "DC Fixture North");
  assert.equal(report.invoices[0].place, "DC Fixture North");
});

test("buyer terms: cuts inside the agreed allowance are not flagged, excess and disallowed cuts are red", () => {
  const terms = { [buyerKey("Fixture Mart")]: { allowances: { promotion: { kind: "percent" as const, basisPoints: 200 }, penalty: { kind: "none" as const } } } };
  const within = runLeakCheck([inv("T-1", 100000), cut("T-1", 2000, "Promo scheme"), pay("T-1", 98000)], { ...settings, buyerTerms: terms });
  assert.deepEqual(within.findings, []);
  assert.equal(within.invoices[0].status, "paid-right");

  const over = runLeakCheck([inv("T-2", 100000), cut("T-2", 5000, "Promo scheme"), pay("T-2", 95000)], { ...settings, buyerTerms: terms });
  assert.deepEqual(over.findings.map(f => [f.type, f.tone, f.amount]), [["cut-over-terms", "red", BigInt(300000)]]);
  assert.equal(over.findings[0].facts.allowed, BigInt(200000));
  assert.equal(over.findings[0].facts.cut, BigInt(500000));

  const banned = runLeakCheck([inv("T-3", 100000), cut("T-3", 1500, "Late delivery penalty"), pay("T-3", 98500)], { ...settings, buyerTerms: terms });
  assert.deepEqual(banned.findings.map(f => [f.type, f.tone, f.amount]), [["cut-not-allowed", "red", BigInt(150000)]]);

  const otherBuyer = runLeakCheck([inv("T-4", 100000, { buyer: "Fixture Bazaar" }), cut("T-4", 2000, "Promo scheme"), pay("T-4", 98000)], { ...settings, buyerTerms: terms });
  assert.deepEqual(otherBuyer.findings.map(f => f.type), ["check-cut"]);
});

test("buyer payment terms override the default due date for that buyer only", () => {
  const terms = { [buyerKey("Fixture Mart")]: { paymentTermsDays: 90 } };
  const report = runLeakCheck([inv("D-1", 1000, { date: "2026-10-01" }), inv("D-2", 1000, { date: "2026-10-01", buyer: "Fixture Bazaar" }), inv("Z-1", 100), pay("Z-1", 100, { date: "2026-12-20" })], { ...settings, buyerTerms: terms });
  const byNo = Object.fromEntries(report.invoices.map(i => [i.invoiceNo, i]));
  assert.equal(byNo["D-1"].dueDate, "2026-12-30");
  assert.equal(byNo["D-1"].status, "waiting");
  assert.equal(byNo["D-2"].status, "missing");
});

test("findings carry structured facts so every language can render the same numbers", () => {
  const report = runLeakCheck([inv("S-1", 1000), pay("S-1", 700)], settings);
  const finding = report.findings[0];
  assert.equal(finding.type, "short-paid");
  assert.deepEqual(finding.facts, { billed: BigInt(100000), paid: BigInt(70000), cut: BigInt(0), gap: BigInt(30000), dueDate: "2026-10-31" });
});

test("source union counts each row once across overlapping exports but keeps repeats inside one file", () => {
  const a = pay("U-1", 500, { source: { kind: "payment", file: "jan-mar.csv", line: 2 } });
  const b = pay("U-1", 500, { source: { kind: "payment", file: "jan-jun.csv", line: 2 } });
  const c = pay("U-2", 800, { source: { kind: "payment", file: "jan-jun.csv", line: 3 } });
  const d1 = cut("U-3", 100, "Shortage", { ref: "DN-9", source: { kind: "deduction", file: "cuts.csv", line: 2 } });
  const d2 = cut("U-3", 100, "Shortage", { ref: "DN-9", source: { kind: "deduction", file: "cuts.csv", line: 3 } });
  const { records, overlapping } = unionSources([
    { sourceId: "s1", records: [a] },
    { sourceId: "s2", records: [b, c] },
    { sourceId: "s3", records: [d1, d2] },
  ]);
  assert.equal(overlapping, 1);
  assert.deepEqual(records.map(r => `${r.source.file}:${r.source.line}`).sort(), ["cuts.csv:2", "cuts.csv:3", "jan-jun.csv:3", "jan-mar.csv:2"]);
});

test("recovery counts only new money rows for the case invoice, capped at the case amount", () => {
  const before = [inv("R-1", 1000), pay("R-1", 700)];
  const topUp = pay("R-1", 200, { date: "2026-12-15", source: { kind: "payment", file: "dec.csv", line: 4 } });
  const reversal = cut("R-1", 150, "Reversal of shortage", { source: { kind: "deduction", file: "dec.csv", line: 5 } });
  const other = pay("R-9", 999);
  const partial = measureRecovery({ invoiceKey: "R1", amount: BigInt(30000), before, now: [...before, topUp, other] });
  assert.deepEqual(partial, { recovered: BigInt(20000), status: "partial", rows: [topUp.source] });
  const full = measureRecovery({ invoiceKey: "R1", amount: BigInt(30000), before, now: [...before, topUp, reversal, other] });
  assert.equal(full.recovered, BigInt(30000));
  assert.equal(full.status, "full");
  assert.equal(full.rows.length, 2);
  assert.equal(measureRecovery({ invoiceKey: "R1", amount: BigInt(30000), before, now: before }).status, "none");
});

test("dispute drafts are deterministic, cite every proof row and invent nothing", () => {
  const report = runLeakCheck([inv("P-1", 1000, { ref: "PO-1" }), grn("P-1", 1000), cut("P-1", 300, "Shortage", { ref: "DN-1" }), pay("P-1", 700)], settings);
  const finding = report.findings.find(f => f.type === "shortage-over-receipt");
  assert.ok(finding);
  const draft = draftDispute(finding, { businessName: "Fixture Foods", asOf: settings.asOf });
  assert.deepEqual(draft, draftDispute(finding, { businessName: "Fixture Foods", asOf: settings.asOf }));
  assert.match(draft.subject, /P-1/);
  assert.match(draft.body, /₹300/);
  assert.match(draft.body, /Fixture Foods/);
  assert.equal(draft.enclosures.length, finding.sources.length);
  assert.match(draft.enclosures[0], /invoice\.csv — row \d+/);
  assert.doesNotMatch(draft.body, /undefined|null/);
});

test("weekly digest separates new findings, deadlines within seven days and money recovered this week", () => {
  const records = [inv("W-1", 1000, { date: "2026-11-15" }), pay("W-1", 600, { date: "2026-12-18" }), cut("W-2", 50, "Promo", { date: "2026-11-25" }), inv("W-2", 500, { date: "2026-11-01" }), pay("W-2", 450)];
  const report = runLeakCheck(records, settings);
  const shortPaid = report.findings.find(f => f.type === "short-paid");
  assert.ok(shortPaid);
  const digest = buildDigest({
    asOf: settings.asOf, records, report, previousFindingIds: report.findings.filter(f => f.id !== shortPaid.id).map(f => f.id),
    cases: [{ findingId: "old", status: "accepted", recovered: BigInt(12300), recoveredOn: "2026-12-20" }, { findingId: "older", status: "accepted", recovered: BigInt(99900), recoveredOn: "2026-11-01" }],
  });
  assert.equal(digest.from, "2026-12-15");
  assert.equal(digest.expected, BigInt(100000));
  assert.equal(digest.received, BigInt(60000));
  assert.deepEqual(digest.newFindings.map(f => f.id), [shortPaid.id]);
  assert.ok(digest.dueSoon.every(f => f.daysLeft !== null && f.daysLeft >= 0 && f.daysLeft <= 7));
  assert.equal(digest.recovered, BigInt(12300));
  assert.equal(digest.firstCheck, false);
  assert.equal(buildDigest({ asOf: settings.asOf, records, report, previousFindingIds: null, cases: [] }).firstCheck, true);
});

test("patterns warn about repeat shortages at a place and by a transporter, and measure proof win rate", () => {
  const records = [
    inv("X-1", 1000, { place: "DC Fixture East" }), grn("X-1", 900), pay("X-1", 900),
    inv("X-2", 1000, { place: "DC Fixture East" }), grn("X-2", 800), pay("X-2", 800),
    inv("X-3", 1000, { place: "DC Fixture West" }), grn("X-3", 900), pay("X-3", 900),
  ];
  const report = runLeakCheck(records, settings);
  const patterns = findPatterns({
    report,
    dispatches: [
      { invoiceKey: "X1", place: null, transporter: "Fixture Roadways", photos: 2 },
      { invoiceKey: "X2", place: null, transporter: "Fixture Roadways", photos: 0 },
      { invoiceKey: "X3", place: null, transporter: "Fixture Freight", photos: 0 },
    ],
    cases: [{ invoiceKey: "X1", status: "accepted" }, { invoiceKey: "X2", status: "rejected" }, { invoiceKey: "X3", status: "open" }],
  });
  const place = patterns.warnings.find(w => w.kind === "place-shortage");
  assert.equal(place?.label, "DC Fixture East");
  assert.equal(place?.count, 2);
  assert.equal(patterns.warnings.find(w => w.kind === "transporter-shortage")?.label, "Fixture Roadways");
  assert.equal(patterns.warnings.some(w => w.label === "DC Fixture West"), false);
  assert.deepEqual(patterns.proof, { withProof: { won: 1, closed: 1 }, withoutProof: { won: 0, closed: 1 } });
  assert.equal(patterns.places[0].label, "DC Fixture East");
});

const TALLY = `<ENVELOPE><HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER><BODY><IMPORTDATA><REQUESTDATA>
<TALLYMESSAGE><VOUCHER VCHTYPE="Sales" ACTION="Create"><DATE>20261001</DATE><VOUCHERTYPENAME>Sales</VOUCHERTYPENAME><VOUCHERNUMBER>FX/101</VOUCHERNUMBER><PARTYLEDGERNAME>Fixture Mart &amp; Co</PARTYLEDGERNAME>
<LEDGERENTRIES.LIST><LEDGERNAME>Fixture Mart &amp; Co</LEDGERNAME><ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE><AMOUNT>-10000.00</AMOUNT><BILLALLOCATIONS.LIST><NAME>FX/101</NAME><BILLTYPE>New Ref</BILLTYPE><AMOUNT>-10000.00</AMOUNT></BILLALLOCATIONS.LIST></LEDGERENTRIES.LIST>
<LEDGERENTRIES.LIST><LEDGERNAME>Sales</LEDGERNAME><ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE><AMOUNT>10000.00</AMOUNT></LEDGERENTRIES.LIST></VOUCHER></TALLYMESSAGE>
<TALLYMESSAGE><VOUCHER VCHTYPE="Receipt"><DATE>20261115</DATE><VOUCHERTYPENAME>Receipt</VOUCHERTYPENAME><VOUCHERNUMBER>7</VOUCHERNUMBER><PARTYLEDGERNAME>Fixture Mart &amp; Co</PARTYLEDGERNAME>
<ALLLEDGERENTRIES.LIST><LEDGERNAME>Fixture Mart &amp; Co</LEDGERNAME><ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE><AMOUNT>9000.00</AMOUNT><BILLALLOCATIONS.LIST><NAME>FX/101</NAME><BILLTYPE>Agst Ref</BILLTYPE><AMOUNT>9000.00</AMOUNT></BILLALLOCATIONS.LIST></ALLLEDGERENTRIES.LIST>
<ALLLEDGERENTRIES.LIST><LEDGERNAME>Fixture Bank</LEDGERNAME><ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE><AMOUNT>-9000.00</AMOUNT></ALLLEDGERENTRIES.LIST></VOUCHER></TALLYMESSAGE>
<TALLYMESSAGE><VOUCHER VCHTYPE="Credit Note"><DATE>20261120</DATE><VOUCHERTYPENAME>Credit Note</VOUCHERTYPENAME><VOUCHERNUMBER>CN-3</VOUCHERNUMBER><NARRATION>As per buyer debit note&#4;</NARRATION><PARTYLEDGERNAME>Fixture Mart &amp; Co</PARTYLEDGERNAME>
<LEDGERENTRIES.LIST><LEDGERNAME>Shortage Claims</LEDGERNAME><ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE><AMOUNT>-1000.00</AMOUNT></LEDGERENTRIES.LIST>
<LEDGERENTRIES.LIST><LEDGERNAME>Fixture Mart &amp; Co</LEDGERNAME><ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE><AMOUNT>1000.00</AMOUNT><BILLALLOCATIONS.LIST><NAME>FX/101</NAME><BILLTYPE>Agst Ref</BILLTYPE><AMOUNT>1000.00</AMOUNT></BILLALLOCATIONS.LIST></LEDGERENTRIES.LIST></VOUCHER></TALLYMESSAGE>
<TALLYMESSAGE><VOUCHER VCHTYPE="Receipt"><DATE>20261116</DATE><VOUCHERTYPENAME>Receipt</VOUCHERTYPENAME><VOUCHERNUMBER>8</VOUCHERNUMBER><PARTYLEDGERNAME>Fixture Mart &amp; Co</PARTYLEDGERNAME>
<ALLLEDGERENTRIES.LIST><LEDGERNAME>Fixture Mart &amp; Co</LEDGERNAME><ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE><AMOUNT>500.00</AMOUNT></ALLLEDGERENTRIES.LIST></VOUCHER></TALLYMESSAGE>
<TALLYMESSAGE><VOUCHER VCHTYPE="Payment"><DATE>20261117</DATE><VOUCHERTYPENAME>Payment</VOUCHERTYPENAME><VOUCHERNUMBER>2</VOUCHERNUMBER></VOUCHER></TALLYMESSAGE>
</REQUESTDATA></IMPORTDATA></BODY></ENVELOPE>`;

test("Tally XML day book becomes invoice, payment and cut sheets that import without manual mapping", () => {
  const parsed = parseTallyXml(TALLY);
  assert.equal(parsed.vouchers, 5);
  assert.deepEqual(parsed.skipped.map(s => s.line), [4, 5]);
  const all: LeakRecord[] = [];
  for (const kind of ["invoice", "payment", "deduction"] as const) {
    const sheet = parsed.sheets[kind];
    assert.ok(sheet, `${kind} sheet`);
    const { records, rejected } = importRecords(kind, sheet, suggestMapping(kind, sheet.headers), "daybook.xml");
    assert.deepEqual(rejected, []);
    all.push(...records);
  }
  const summary = all.map(r => [r.kind, r.invoiceNo, r.amount, r.date, r.buyer]);
  assert.deepEqual(summary, [
    ["invoice", "FX/101", BigInt(1000000), "2026-10-01", "Fixture Mart & Co"],
    ["payment", "FX/101", BigInt(900000), "2026-11-15", "Fixture Mart & Co"],
    ["deduction", "FX/101", BigInt(100000), "2026-11-20", "Fixture Mart & Co"],
  ]);
  assert.match(all[2].reason ?? "", /Shortage Claims/);
  assert.doesNotMatch(all[2].reason ?? "", /\u0004/);
  assert.equal(all[0].source.line, 1);
});

test("UTF-16 Tally exports are decoded before parsing", () => {
  const text = "<ENVELOPE><VOUCHER><VOUCHERTYPENAME>Sales</VOUCHERTYPENAME></VOUCHER></ENVELOPE>";
  const bytes = new Uint8Array(2 + text.length * 2);
  bytes[0] = 0xff; bytes[1] = 0xfe;
  for (let i = 0; i < text.length; i++) bytes[2 + i * 2] = text.charCodeAt(i);
  assert.equal(decodeTextBytes(bytes), text);
  assert.equal(decodeTextBytes(new TextEncoder().encode("a,b")), "a,b");
});

test("Hindi renders every finding from facts, with the same rupee amounts", () => {
  for (const key of Object.keys(UI_TEXT.en)) assert.ok(UI_TEXT.hi[key as keyof typeof UI_TEXT.hi], `missing Hindi for ${key}`);
  const report = runLeakCheck([
    inv("H-1", 1000), pay("H-1", 700),
    inv("H-2", 1000, { date: "2026-12-20" }), grn("H-2", 1000), cut("H-2", 200, "Shortage"), pay("H-2", 800),
    inv("H-3", 1000), cut("H-3", 100, "Display charges"), pay("H-3", 900),
  ], settings);
  for (const finding of report.findings) {
    const en = findingText(finding, "en");
    const hi = findingText(finding, "hi");
    assert.equal(en.title, finding.title);
    assert.notEqual(hi.title, finding.title);
    assert.match(hi.title + hi.detail + hi.action, /[\u0900-\u097F]/);
    assert.ok(hi.detail.includes("₹"), `${finding.type} Hindi detail cites an amount`);
  }
});

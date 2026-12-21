import type { RecordKind } from "./leak-import";

/**
 * Synthetic files for the "Try with sample files" walkthrough. Every name is
 * marked "(sample)" and every number is invented for the demo story; none of
 * it describes a real business. Dates are relative to `asOf` so the story
 * stays current.
 */
export type SampleFile = { kind: RecordKind; name: string; text: string };

export const sampleSettings = { paymentTermsDays: 30, disputeWindowDays: 30 } as const;

const SB = "Swift Basket (sample)";
const MA = "Metro Aisle (sample)";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function daysBefore(asOf: string, days: number): Date {
  const date = new Date(Date.UTC(+asOf.slice(0, 4), +asOf.slice(5, 7) - 1, +asOf.slice(8, 10)));
  date.setUTCDate(date.getUTCDate() - days);
  return date;
}
const pad = (n: number) => String(n).padStart(2, "0");
const tally = (d: Date) => `${d.getUTCDate()}-${MONTHS[d.getUTCMonth()]}-${String(d.getUTCFullYear()).slice(2)}`;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const slash = (d: Date) => `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
const dash = (d: Date) => `${pad(d.getUTCDate())}-${pad(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`;
const grouped = (rupees: number) => new Intl.NumberFormat("en-IN").format(rupees);
const csv = (rows: (string | number)[][]) =>
  rows.map(row => row.map(cell => (/[",\n]/.test(String(cell)) ? `"${String(cell).replace(/"/g, "\"\"")}"` : String(cell))).join(",")).join("\n");

// [invoice, buyer, days ago, rupees]
const INVOICES: [string, string, number, number][] = [
  ["SF-001", SB, 58, 120000], ["SF-002", SB, 56, 240000], ["SF-003", SB, 55, 180000], ["SF-004", SB, 50, 300000],
  ["SF-005", SB, 49, 100000], ["SF-005", SB, 49, 50000], ["SF-006", SB, 48, 200000], ["SF-007", SB, 46, 90000],
  ["SF-008", SB, 10, 110000], ["SF-009", SB, 44, 75000], ["MA-101", MA, 52, 250000], ["MA-102", MA, 47, 220000],
  ["MA-103", MA, 45, 96000], ["MA-104", MA, 70, 140000], ["MA-105", MA, 43, 130000], ["MA-106", MA, 42, 274000],
  ["MA-107", MA, 41, 190000],
];
// [GRN, days ago, invoice, rupees received]
const RECEIPTS: [string, number, string, number][] = [
  ["GRN-7702", 54, "SF-002", 240000], ["GRN-7703", 53, "SF-003", 171000], ["GRN-7704", 48, "SF-004", 300000],
  ["GRN-7706", 46, "SF-006", 192000], ["GRN-7707", 44, "SF-007", 84000],
];
// [note, days ago, invoice, reason, signed rupees]
const CUTS: [string, number, string, string, number][] = [
  ["DN-501", 12, "SF-002", "Shortage", 12000], ["DN-502", 18, "SF-003", "Short received", 9000],
  ["DN-503", 15, "SF-005", "Fill rate penalty", 3000], ["DN-504", 20, "SF-006", "Shortage", 8000],
  ["DN-504", 8, "SF-006", "Shortage", 8000], ["TDS-509", 11, "SF-009", "TDS u/s 194Q", 75],
  ["MA-DN-11", 6, "MA-102", "Display scheme Q3", 11000], ["MA-DN-12", 25, "MA-103", "Damaged in transit", 4800],
  ["MA-DN-13", 22, "MA-107", "Late delivery penalty", 9500], ["MA-DN-14", 9, "MA-107", "Late delivery penalty reversal", -9500],
  ["MA-DN-15", 14, "MA-199", "Listing fee", 5000],
];
// [invoice as the buyer wrote it, days ago, rupees, buyer]
const PAYMENTS: [string, number, number, string][] = [
  ["SF-001", 20, 40000, SB], ["SF-001", 15, 50000, SB], ["SF-001", 10, 30000, SB], ["SF-002", 10, 228000, SB],
  ["SF-003", 16, 171000, SB], ["SF-004", 10, 285000, SB], ["SF-005", 13, 147000, SB], ["SF-006", 7, 184000, SB],
  ["SF-007", 9, 84000, SB], ["SF-009", 11, 74925, SB], ["101", 12, 250000, MA], ["MA-102", 5, 209000, MA],
  ["MA-103", 4, 91200, MA], ["MA-105", 8, 134000, MA], ["MA-106", 6, 274000, MA], ["MA-107", 3, 190000, MA],
];

/** Four synthetic files in four different layouts, as a supplier would export them. */
export function buildSampleFiles(asOf: string): SampleFile[] {
  const at = (days: number) => daysBefore(asOf, days);
  const billed = INVOICES.reduce((total, [, , , rupees]) => total + rupees, 0);
  return [
    {
      kind: "invoice",
      name: "sample-sales-register.csv",
      text: csv([
        ["Demo Foods (sample) - Sales Register"],
        ["Date", "Voucher No.", "Party Name", "PO No", "Amount"],
        ...INVOICES.map(([no, buyer, days, rupees], i) => [tally(at(days)), no, buyer, `PO-${4100 + i}`, `${grouped(rupees)}.00`]),
        ["", "", "Grand Total", "", `${grouped(billed)}.00`],
      ]),
    },
    {
      kind: "receipt",
      name: "sample-buyer-receipts.csv",
      text: csv([
        ["GRN No", "GRN Date", "Invoice Number", "Received Value", "Retailer"],
        ...RECEIPTS.map(([grn, days, invoice, rupees]) => [grn, iso(at(days)), invoice, rupees, SB]),
      ]),
    },
    {
      kind: "deduction",
      name: "sample-debit-notes.csv",
      text: csv([
        ["Debit Note No", "DN Date", "Invoice Ref", "Reason", "Debit Amount", "Buyer"],
        ...CUTS.map(([note, days, invoice, reason, rupees]) => [note, slash(at(days)), invoice, reason, grouped(rupees), invoice.startsWith("SF") ? SB : MA]),
      ]),
    },
    {
      kind: "payment",
      name: "sample-bank-credits.csv",
      text: csv([
        ["UTR", "Value Date", "Invoice No", "Amount Paid", "Buyer"],
        ...PAYMENTS.map(([invoice, days, rupees, buyer], i) => [`SAMPLEUTR${pad(i + 1)}`, dash(at(days)), invoice, `Rs. ${grouped(rupees)}`, buyer]),
      ]),
    },
  ];
}

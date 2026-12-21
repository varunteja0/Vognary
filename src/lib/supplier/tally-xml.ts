import { parseRupees, type RecordKind } from "./leak-import";
import type { Sheet, SheetRow } from "./sheet";

/**
 * Reads a Tally day book exported as XML (Display → Day Book → Export → XML).
 * Structure follows Tally's published XML integration format:
 * ENVELOPE › BODY › … › TALLYMESSAGE › VOUCHER, with ledger entries and bill allocations.
 * Beta: only Sales, Receipt, Credit Note and Journal vouchers are read. Everything else is listed as skipped.
 */

export type TallySkip = { line: number; reason: string };
export type TallyParse = { sheets: Partial<Record<RecordKind, Sheet>>; vouchers: number; skipped: TallySkip[] };

export const TALLY_LIMITS = { vouchers: 50_000 } as const;

const HEADERS: Partial<Record<RecordKind, string[]>> = {
  invoice: ["Invoice No", "Amount", "Date", "Buyer"],
  payment: ["Invoice No", "Amount", "Date", "Buyer", "Reference"],
  deduction: ["Invoice No", "Amount", "Date", "Buyer", "Reason", "Note No"],
};

/** Tally often exports UTF-16 with a byte-order mark. Everything else is read as UTF-8. */
export function decodeTextBytes(bytes: Uint8Array): string {
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes.subarray(2));
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes.subarray(2));
  const text = new TextDecoder("utf-8").decode(bytes);
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

export function looksLikeTallyXml(text: string): boolean {
  const head = text.slice(0, 4000).toUpperCase();
  return head.includes("<ENVELOPE") && (head.includes("TALLYMESSAGE") || head.includes("<VOUCHER"));
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'" };

function clean(raw: string): string {
  return raw
    .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, entity: string) => {
      if (entity[0] !== "#") return ENTITIES[entity.toLowerCase()] ?? "";
      const code = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : "";
    })
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Removes nested `*.LIST` blocks so a parent's own tags are not confused with a child's. */
function ownTags(block: string): string {
  let out = block;
  for (let pass = 0; pass < 8; pass++) {
    const next = out.replace(/<([A-Z0-9_]+(?:\.[A-Z0-9_]+)*\.LIST)\b[^>]*\/>/gi, "").replace(/<([A-Z0-9_]+(?:\.[A-Z0-9_]+)*\.LIST)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
    if (next === out) break;
    out = next;
  }
  return out;
}

function tag(block: string, name: string): string {
  const match = new RegExp(`<${name.replace(/\./g, "\\.")}\\b[^>]*>([\\s\\S]*?)</${name.replace(/\./g, "\\.")}>`, "i").exec(block);
  return match ? clean(match[1]) : "";
}

function lists(block: string, pattern: string): string[] {
  const out: string[] = [];
  const re = new RegExp(`<(${pattern})\\b[^>]*>([\\s\\S]*?)</\\1>`, "gi");
  for (let match = re.exec(block); match; match = re.exec(block)) out.push(match[2]);
  return out;
}

type Bill = { name: string; type: string; amount: bigint };
type Entry = { ledger: string; isParty: boolean; credit: boolean; amount: bigint; bills: Bill[] };

const abs = (value: bigint) => (value < BigInt(0) ? -value : value);
const amountOf = (text: string) => parseRupees(text) ?? BigInt(0);

function rupeesText(paise: bigint): string {
  const hundred = BigInt(100);
  return `${(paise / hundred).toString()}.${(paise % hundred).toString().padStart(2, "0")}`;
}

function isoDate(text: string): string {
  return /^\d{8}$/.test(text) ? `${text.slice(0, 4)}-${text.slice(4, 6)}-${text.slice(6, 8)}` : text;
}

function readEntries(voucher: string): Entry[] {
  return lists(voucher, "(?:ALL)?LEDGERENTRIES\\.LIST").map(block => {
    const own = ownTags(block);
    const amount = amountOf(tag(own, "AMOUNT"));
    const deemed = tag(own, "ISDEEMEDPOSITIVE").toLowerCase();
    return {
      ledger: tag(own, "LEDGERNAME"),
      isParty: tag(own, "ISPARTYLEDGER").toLowerCase() === "yes",
      credit: deemed ? deemed === "no" : amount > BigInt(0),
      amount: abs(amount),
      bills: lists(block, "BILLALLOCATIONS\\.LIST").map(bill => {
        const billOwn = ownTags(bill);
        return { name: tag(billOwn, "NAME"), type: tag(billOwn, "BILLTYPE").toLowerCase(), amount: abs(amountOf(tag(billOwn, "AMOUNT"))) };
      }),
    };
  });
}

type Kind = "sales" | "receipt" | "credit-note" | "journal" | "other";

function voucherKind(name: string): Kind {
  const n = name.toLowerCase();
  if (/credit\s*note/.test(n)) return "credit-note";
  if (/debit\s*note/.test(n)) return "other";
  if (/receipt/.test(n)) return "receipt";
  if (/journal/.test(n)) return "journal";
  if (/sales|invoice/.test(n) && !/return|order/.test(n)) return "sales";
  return "other";
}

export function parseTallyXml(text: string): TallyParse {
  const rows: Record<"invoice" | "payment" | "deduction", SheetRow[]> = { invoice: [], payment: [], deduction: [] };
  const skipped: TallySkip[] = [];
  const re = /<VOUCHER\b([^>]*)>([\s\S]*?)<\/VOUCHER>/gi;
  let line = 0;
  for (let match = re.exec(text); match; match = re.exec(text)) {
    line++;
    if (line > TALLY_LIMITS.vouchers) { skipped.push({ line, reason: `Only the first ${TALLY_LIMITS.vouchers} vouchers are read. Export a shorter period.` }); break; }
    const skip = (reason: string) => skipped.push({ line, reason });
    const body = match[2];
    const own = ownTags(body);
    const typeName = tag(own, "VOUCHERTYPENAME") || clean(/VCHTYPE\s*=\s*"([^"]*)"/i.exec(match[1])?.[1] ?? "");
    const kind = voucherKind(typeName);
    if (kind === "other") { skip(`${typeName || "Unnamed"} vouchers are not read`); continue; }
    const date = isoDate(tag(own, "DATE"));
    const number = tag(own, "VOUCHERNUMBER");
    const narration = tag(own, "NARRATION");
    const partyName = tag(own, "PARTYLEDGERNAME");
    const entries = readEntries(body);

    if (kind === "sales") {
      const party = entries.find(e => e.bills.some(b => b.type === "new ref")) ?? entries.find(e => partyName && e.ledger === partyName) ?? entries.find(e => e.isParty);
      if (!party || party.amount === BigInt(0)) { skip("Sales voucher without a buyer ledger amount"); continue; }
      const invoiceNo = party.bills.find(b => b.type === "new ref")?.name || number;
      if (!invoiceNo) { skip("Sales voucher without a number"); continue; }
      rows.invoice.push({ line, cells: [invoiceNo, rupeesText(party.amount), date, party.ledger] });
      continue;
    }

    const against = entries.filter(e => e.bills.some(b => b.type === "agst ref") && (kind !== "journal" || e.credit));
    if (!against.length) {
      skip(kind === "receipt" ? "Receipt on account, not against a bill" : kind === "journal" ? "Journal does not reduce what a buyer owes against a bill" : "Credit note not against a bill");
      continue;
    }
    const others = entries.filter(e => !e.bills.length && e.ledger).map(e => e.ledger);
    const reason = [others.join(", "), narration].filter(Boolean).join(" — ");
    for (const entry of against) {
      for (const bill of entry.bills.filter(b => b.type === "agst ref" && b.name && b.amount > BigInt(0))) {
        if (kind === "receipt") rows.payment.push({ line, cells: [bill.name, rupeesText(bill.amount), date, entry.ledger, number ? `Receipt ${number}` : ""] });
        else rows.deduction.push({ line, cells: [bill.name, rupeesText(bill.amount), date, entry.ledger, reason || typeName, number] });
      }
    }
  }
  const sheets: Partial<Record<RecordKind, Sheet>> = {};
  for (const kind of ["invoice", "payment", "deduction"] as const) {
    if (rows[kind].length) sheets[kind] = { headers: HEADERS[kind] ?? [], headerLine: 0, rows: rows[kind] };
  }
  return { sheets, vouchers: line, skipped };
}

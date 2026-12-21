import { createHash } from "node:crypto";

import { KIND_FIELDS, RECORD_KINDS, type ColumnMapping, type FieldKey, type LeakRecord, type RecordKind } from "./leak-import";

export const UPLOAD_LIMITS = { records: 20_000, bytes: 8 * 1024 * 1024, fileName: 200, headers: 100, headerChars: 200 } as const;
const MAX_PAISE = BigInt("1000000000000000");
const TEXT_LIMITS = { invoiceNo: 120, buyer: 200, place: 200, reason: 500, ref: 120 } as const;

export type UploadOrigin = "sheet" | "tally-xml";
export type Upload = {
  kind: RecordKind;
  origin: UploadOrigin;
  fileName: string;
  headers: string[];
  mapping: ColumnMapping;
  skipped: number;
  records: LeakRecord[];
};

export type UploadCheck = { ok: true; upload: Upload } | { ok: false; error: string };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function optionalText(value: unknown, max: number): string | null | undefined {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string" || value.length > max) return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function readRecord(value: unknown, kind: RecordKind, fileName: string, index: number): LeakRecord | string {
  const where = `Row ${index + 1}`;
  if (!isObject(value) || value.kind !== kind) return `${where} is not a ${kind} row.`;
  const invoiceNo = typeof value.invoiceNo === "string" ? value.invoiceNo.trim() : "";
  if (!invoiceNo || invoiceNo.length > TEXT_LIMITS.invoiceNo) return `${where} has no usable invoice number.`;
  if (typeof value.amount !== "bigint" || value.amount > MAX_PAISE || value.amount < -MAX_PAISE) return `${where} has no exact amount.`;
  if (value.date !== null && !isDay(value.date)) return `${where} has a date that is not a real calendar day.`;
  const buyer = optionalText(value.buyer, TEXT_LIMITS.buyer);
  const place = optionalText(value.place, TEXT_LIMITS.place);
  const reason = optionalText(value.reason, TEXT_LIMITS.reason);
  const ref = optionalText(value.ref, TEXT_LIMITS.ref);
  if (buyer === undefined || place === undefined || reason === undefined || ref === undefined) return `${where} has text that is too long.`;
  const source = value.source;
  const line = isObject(source) && Number.isInteger(source.line) && (source.line as number) >= 0 && (source.line as number) <= 10_000_000 ? source.line as number : null;
  if (line === null) return `${where} does not say which line of the file it came from.`;
  return { kind, invoiceNo, amount: value.amount, date: value.date as string | null, buyer, reason, ref, place, source: { kind, file: fileName, line } };
}

/** Checks a browser-prepared file before it is saved. Every row must still cite its file line. */
export function validateUpload(value: unknown): UploadCheck {
  if (!isObject(value)) return { ok: false, error: "Send the file as a JSON object." };
  const kind = value.kind as RecordKind;
  if (!RECORD_KINDS.includes(kind)) return { ok: false, error: "Choose what kind of file this is." };
  const origin = value.origin;
  if (origin !== "sheet" && origin !== "tally-xml") return { ok: false, error: "Unknown file origin." };
  const fileName = typeof value.fileName === "string" ? value.fileName.trim() : "";
  if (!fileName || fileName.length > UPLOAD_LIMITS.fileName) return { ok: false, error: "The file needs a name of at most 200 characters." };
  const headers = value.headers;
  if (!Array.isArray(headers) || headers.length > UPLOAD_LIMITS.headers || headers.some(h => typeof h !== "string" || h.length > UPLOAD_LIMITS.headerChars)) {
    return { ok: false, error: "The column headings could not be read." };
  }
  const mapping: ColumnMapping = {};
  if (!isObject(value.mapping)) return { ok: false, error: "Confirm which column holds each value." };
  for (const [field, column] of Object.entries(value.mapping)) {
    if (!KIND_FIELDS[kind].includes(field as FieldKey) || !Number.isInteger(column) || (column as number) < 0 || (column as number) >= headers.length) {
      return { ok: false, error: `Column choice for ${field} does not match the file.` };
    }
    mapping[field as FieldKey] = column as number;
  }
  const skipped = Number.isInteger(value.skipped) && (value.skipped as number) >= 0 ? value.skipped as number : 0;
  if (!Array.isArray(value.records) || value.records.length === 0) return { ok: false, error: "The file has no rows we could read." };
  if (value.records.length > UPLOAD_LIMITS.records) return { ok: false, error: `Split the file: at most ${UPLOAD_LIMITS.records.toLocaleString("en-IN")} rows at a time.` };
  const records: LeakRecord[] = [];
  for (const [index, item] of value.records.entries()) {
    const record = readRecord(item, kind, fileName, index);
    if (typeof record === "string") return { ok: false, error: record };
    records.push(record);
  }
  return { ok: true, upload: { kind, origin, fileName, headers: headers as string[], mapping, skipped, records } };
}

/** Same rows in the same order give the same fingerprint, whatever the file was called. */
export function contentFingerprint(upload: Pick<Upload, "kind" | "records">): string {
  const hash = createHash("sha256");
  hash.update(upload.kind);
  for (const r of upload.records) {
    hash.update("\n");
    hash.update(JSON.stringify([r.source.line, r.invoiceNo, r.amount.toString(), r.date, r.buyer, r.reason, r.ref, r.place ?? null]));
  }
  return hash.digest("hex");
}

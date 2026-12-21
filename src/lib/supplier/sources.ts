import { invoiceKey, type LeakRecord } from "./leak-import";

export type SourceRecords = { sourceId: string; records: readonly LeakRecord[] };

/** Two rows are the same business fact when kind, invoice, amount, day, reference and reason all agree. */
export function rowIdentity(record: LeakRecord): string {
  return [
    record.kind,
    invoiceKey(record.invoiceNo),
    record.amount.toString(),
    record.date ?? "",
    record.ref ? invoiceKey(record.ref) : "",
    (record.reason ?? "").toLowerCase().replace(/\s+/g, " ").trim(),
  ].join("|");
}

function counts(records: readonly LeakRecord[]): Map<string, LeakRecord[]> {
  const map = new Map<string, LeakRecord[]>();
  for (const record of records) {
    const key = rowIdentity(record);
    const list = map.get(key);
    if (list) list.push(record);
    else map.set(key, [record]);
  }
  return map;
}

/**
 * Combines every saved file into one set of rows.
 * Overlapping exports (January–March, then January–June) count each row once.
 * A row repeated inside one file stays repeated, because that is how a buyer charges twice.
 */
export function unionSources(sources: readonly SourceRecords[]): { records: LeakRecord[]; overlapping: number } {
  const best = new Map<string, LeakRecord[]>();
  let total = 0;
  for (const source of sources) {
    total += source.records.length;
    for (const [key, list] of counts(source.records)) {
      const current = best.get(key);
      if (!current || list.length > current.length) best.set(key, list);
    }
  }
  const records = [...best.values()].flat();
  return { records, overlapping: total - records.length };
}

/** Rows present in `now` beyond what `before` already held, counting repeats. */
export function newRows(before: readonly LeakRecord[], now: readonly LeakRecord[]): LeakRecord[] {
  const seen = new Map<string, number>();
  for (const record of before) {
    const key = rowIdentity(record);
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  const added: LeakRecord[] = [];
  for (const record of now) {
    const key = rowIdentity(record);
    const left = seen.get(key) ?? 0;
    if (left > 0) seen.set(key, left - 1);
    else added.push(record);
  }
  return added;
}

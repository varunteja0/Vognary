import { importRecords, suggestMapping, type ColumnMapping, type RecordKind } from "@/lib/supplier/leak-import";
import { buildSampleFiles } from "@/lib/supplier/leak-samples";
import { parseSheet, type Sheet } from "@/lib/supplier/sheet";
import type { SourceOrigin } from "@/lib/supplier/workspace-types";
import { callSupplier, type SourceResult } from "./api";

// Loaded only when someone adds a file or tries the samples, so the first screen stays light.

/** Reads every row in this tab, then saves only the rows that hold an invoice number and amount. Null when no row could be read. */
export async function saveSheet(workspaceId: string, kind: RecordKind, origin: SourceOrigin, fileName: string, sheet: Sheet, mapping: ColumnMapping): Promise<SourceResult | null> {
  const { records, rejected } = importRecords(kind, sheet, mapping, fileName);
  if (!records.length) return null;
  return callSupplier<SourceResult>(workspaceId, "POST", "/api/supplier/sources", {
    kind,
    origin,
    fileName,
    headers: sheet.headers,
    mapping,
    skipped: rejected.length,
    records,
  });
}

/** Saves the four synthetic sample files in order. Returns the last saved result. */
export async function saveSampleFiles(workspaceId: string, asOf: string): Promise<SourceResult | null> {
  let last: SourceResult | null = null;
  for (const file of buildSampleFiles(asOf)) {
    const sheet = parseSheet(file.text);
    last = (await saveSheet(workspaceId, file.kind, "sheet", file.name, sheet, suggestMapping(file.kind, sheet.headers))) ?? last;
  }
  return last;
}

import type { CellObject } from "xlsx";
import { parseSheet, sheetFromRecords, SheetError, SHEET_LIMITS, type Sheet } from "@/lib/supplier/sheet";
import { decodeTextBytes, looksLikeTallyXml, parseTallyXml, type TallyParse } from "@/lib/supplier/tally-xml";

export const MAX_FILE_BYTES = 8 * 1024 * 1024;
export const ACCEPTED_FILES = ".csv,.tsv,.txt,.xlsx,.xls";

const pad = (n: number) => String(n).padStart(2, "0");

function numberText(value: number): string {
  if (Number.isInteger(value)) return String(value);
  const paise = Math.round(value * 100);
  return Math.abs(value * 100 - paise) < 1e-6 ? (paise / 100).toFixed(2) : String(value);
}

/** Reads a file in this browser tab only. Nothing is sent anywhere. */
export async function readSheetFile(file: File): Promise<Sheet> {
  if (file.size > MAX_FILE_BYTES) throw new Error("This file is larger than 8 MB. Export one month at a time.");
  if (/\.(xlsx|xls)$/i.test(file.name)) return readWorkbook(await file.arrayBuffer());
  if (!/\.(csv|tsv|txt)$/i.test(file.name)) throw new Error("Use a .csv or .xlsx file. Most accounting software can export one.");
  return parseSheet(decodeTextBytes(new Uint8Array(await file.arrayBuffer())));
}

/** Reads a Tally Day Book XML export in this browser tab. UTF-16 exports are decoded too. */
export async function readTallyFile(file: File): Promise<TallyParse> {
  if (file.size > MAX_FILE_BYTES) throw new Error("This file is larger than 8 MB. Export one month at a time.");
  const text = decodeTextBytes(new Uint8Array(await file.arrayBuffer()));
  if (!looksLikeTallyXml(text)) throw new Error("This is not a Tally XML export. In Tally, open Day Book and export it as XML.");
  return parseTallyXml(text);
}

async function readWorkbook(data: ArrayBuffer): Promise<Sheet> {
  const XLSX = await import("xlsx");
  const book = XLSX.read(data, { type: "array", cellNF: true, sheetRows: SHEET_LIMITS.rows + SHEET_LIMITS.headerSearch + 1 });
  const sheet = book.SheetNames.map(name => book.Sheets[name]).find(ws => ws?.["!ref"]);
  const ref = sheet?.["!ref"];
  if (!sheet || !ref) throw new SheetError("EMPTY");
  const range = XLSX.utils.decode_range(ref);
  if (range.e.c - range.s.c + 1 > SHEET_LIMITS.columns) throw new SheetError("TOO_MANY_COLUMNS");

  const text = (cell: CellObject): string => {
    if (cell.t === "n" && typeof cell.v === "number") {
      if (typeof cell.z === "string" && XLSX.SSF.is_date(cell.z)) {
        const day = XLSX.SSF.parse_date_code(cell.v);
        if (day) return `${day.y}-${pad(day.m)}-${pad(day.d)}`;
      }
      return numberText(cell.v);
    }
    if (cell.t === "e" || cell.v === undefined || cell.v === null) return "";
    return String(cell.v);
  };

  // Start at row 0 so row numbers in citations match what Excel shows.
  const records: string[][] = [];
  for (let r = 0; r <= range.e.r; r++) {
    const row: string[] = [];
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cell = sheet[XLSX.utils.encode_cell({ r, c })] as CellObject | undefined;
      row.push(cell ? text(cell) : "");
    }
    records.push(row);
  }
  return sheetFromRecords(records);
}

export const SHEET_LIMITS = { rows: 20_000, columns: 100, cellChars: 10_000, headerSearch: 40 } as const;

export type SheetErrorCode = "EMPTY" | "TOO_MANY_ROWS" | "TOO_MANY_COLUMNS" | "CELL_TOO_LONG" | "NO_HEADER" | "UNCLOSED_QUOTE";

const MESSAGES: Record<SheetErrorCode, string> = {
  EMPTY: "This file has no rows.",
  TOO_MANY_ROWS: `This file has more than ${SHEET_LIMITS.rows.toLocaleString("en-IN")} rows. Split it by month and add one at a time.`,
  TOO_MANY_COLUMNS: `This file has more than ${SHEET_LIMITS.columns} columns. Export only the columns you need.`,
  CELL_TOO_LONG: "One cell is too long to be a real value. Check the file is a plain export.",
  NO_HEADER: "We could not find column names. The first row should name each column.",
  UNCLOSED_QUOTE: "A quote mark is never closed, so the file cannot be read safely. Re-export it from your software.",
};

export class SheetError extends Error {
  constructor(readonly code: SheetErrorCode) {
    super(MESSAGES[code]);
    this.name = "SheetError";
  }
}

/** `line` is the spreadsheet row number a person sees in Excel (blank rows count, wrapped cells do not). */
export type SheetRow = { line: number; cells: string[] };
export type Sheet = { headers: string[]; headerLine: number; rows: SheetRow[] };

const DELIMITERS = [",", ";", "\t"] as const;

function detectDelimiter(text: string): string {
  const counts = new Map<string, number>(DELIMITERS.map(d => [d, 0]));
  let quoted = false;
  let lines = 0;
  for (let i = 0; i < text.length && i < 8192 && lines < 10; i++) {
    const ch = text[i];
    if (ch === "\"") quoted = !quoted;
    else if (!quoted && ch === "\n") lines++;
    else if (!quoted && counts.has(ch)) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  let best: string = ",";
  for (const d of DELIMITERS) if ((counts.get(d) ?? 0) > (counts.get(best) ?? 0)) best = d;
  return best;
}

function checkCell(cell: string): string {
  if (cell.length > SHEET_LIMITS.cellChars) throw new SheetError("CELL_TOO_LONG");
  return cell.trim();
}

function parseRecords(input: string): string[][] {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const delimiter = detectDelimiter(text);
  const maxRecords = SHEET_LIMITS.rows + SHEET_LIMITS.headerSearch + 1;
  const records: string[][] = [];
  let record: string[] = [];
  let cell = "";
  let quoted = false;
  let atFieldStart = true;

  const endCell = () => {
    record.push(checkCell(cell));
    if (record.length > SHEET_LIMITS.columns) throw new SheetError("TOO_MANY_COLUMNS");
    cell = "";
    atFieldStart = true;
  };
  const endRecord = () => {
    endCell();
    records.push(record);
    if (records.length > maxRecords) throw new SheetError("TOO_MANY_ROWS");
    record = [];
  };

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === "\"") {
        if (text[i + 1] === "\"") { cell += "\""; i++; }
        else quoted = false;
      } else {
        cell += ch;
        if (cell.length > SHEET_LIMITS.cellChars) throw new SheetError("CELL_TOO_LONG");
      }
      continue;
    }
    if (ch === "\"" && atFieldStart) { quoted = true; atFieldStart = false; continue; }
    if (ch === delimiter) { endCell(); continue; }
    if (ch === "\r") { if (text[i + 1] === "\n") i++; endRecord(); continue; }
    if (ch === "\n") { endRecord(); continue; }
    cell += ch;
    atFieldStart = false;
  }
  if (quoted) throw new SheetError("UNCLOSED_QUOTE");
  if (cell !== "" || record.length > 0) endRecord();
  return records;
}

const NUMBERISH = /^[-+(]?\s*(?:₹|rs\.?|inr)?\s*[\d,.]+\)?$|^\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}/i;
/** Rows of only dashes or asterisks are separators, as in bank statements. */
const isBlank = (cells: string[]) => cells.every(c => c === "" || !/[\p{L}\p{N}]/u.test(c));
const labelScore = (cells: string[]) => cells.filter(c => c !== "" && !NUMBERISH.test(c)).length;

/** Builds a sheet from already-split records (CSV parser output or spreadsheet cells). */
export function sheetFromRecords(records: string[][]): Sheet {
  const cleaned = records.map(r => r.map(c => checkCell(String(c ?? ""))));
  if (cleaned.some(r => r.length > SHEET_LIMITS.columns)) throw new SheetError("TOO_MANY_COLUMNS");
  const candidates = cleaned.map((cells, index) => ({ cells, index })).filter(r => !isBlank(r.cells));
  if (candidates.length === 0) throw new SheetError("EMPTY");

  let header = candidates[0];
  let bestScore = labelScore(header.cells);
  for (const candidate of candidates.slice(1, SHEET_LIMITS.headerSearch)) {
    const score = labelScore(candidate.cells);
    if (score > bestScore) { header = candidate; bestScore = score; }
  }
  if (bestScore === 0) throw new SheetError("NO_HEADER");

  const rows: SheetRow[] = [];
  for (let i = header.index + 1; i < cleaned.length; i++) {
    if (!isBlank(cleaned[i])) rows.push({ line: i + 1, cells: cleaned[i] });
  }
  if (rows.length > SHEET_LIMITS.rows) throw new SheetError("TOO_MANY_ROWS");

  let width = header.cells.length;
  for (const row of rows) if (row.cells.length > width) width = row.cells.length;
  const seen = new Map<string, number>();
  const headers = Array.from({ length: width }, (_, i) => {
    const base = header.cells[i] || `Column ${i + 1}`;
    const count = (seen.get(base.toLowerCase()) ?? 0) + 1;
    seen.set(base.toLowerCase(), count);
    return count === 1 ? base : `${base} (${count})`;
  });
  return { headers, headerLine: header.index + 1, rows };
}

/** Parses CSV or tab/semicolon separated text exported by accounting software or a buyer portal. */
export function parseSheet(text: string): Sheet {
  return sheetFromRecords(parseRecords(text));
}

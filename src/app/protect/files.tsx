"use client";

import { useState, type ChangeEvent } from "react";
import { BadgeIndianRupee, CircleCheck, FileCode2, FolderOpen, PackageCheck, Receipt, Scissors, Trash2, type LucideIcon } from "lucide-react";
import type { UiKey } from "@/lib/supplier/i18n";
import {
  FIELD_LABELS,
  KIND_FIELDS,
  missingRequired,
  REQUIRED_FIELDS,
  suggestMapping,
  type ColumnMapping,
  type FieldKey,
  type RecordKind,
} from "@/lib/supplier/leak-import";
import type { Sheet } from "@/lib/supplier/sheet";
import type { SourceView, SupplierWorkspace } from "@/lib/supplier/workspace-types";
import { ACCEPTED_FILES, readSheetFile, readTallyFile } from "../leak-check/read-file";
import { ApiError, callSupplier, type SourceResult } from "./api";
import { saveSheet } from "./importer";
import type { Ctx } from "./store";
import { useT } from "./ui";
import s from "./protect.module.css";

type Tile = { kind: RecordKind | "tally"; title: UiKey; hint: UiKey; icon: LucideIcon };
const TILES: Tile[] = [
  { kind: "invoice", title: "tileInvoices", hint: "hintInvoices", icon: Receipt },
  { kind: "receipt", title: "tileReceipts", hint: "hintReceipts", icon: PackageCheck },
  { kind: "deduction", title: "tileCuts", hint: "hintCuts", icon: Scissors },
  { kind: "payment", title: "tilePayments", hint: "hintPayments", icon: BadgeIndianRupee },
  { kind: "tally", title: "tileTally", hint: "hintTally", icon: FileCode2 },
];
const KIND_TITLE: Record<RecordKind, UiKey> = { invoice: "tileInvoices", receipt: "tileReceipts", deduction: "tileCuts", payment: "tilePayments" };

type Pending = { kind: RecordKind; fileName: string; sheet: Sheet; mapping: ColumnMapping };

const sameHeaders = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((header, index) => header.trim().toLowerCase() === b[index]?.trim().toLowerCase());

export function FilesView({ ctx }: { ctx: Ctx }) {
  const { tx, day } = useT();
  const [pending, setPending] = useState<Pending | null>(null);
  const active = ctx.workspace.sources.filter(source => !source.removedAt);

  const resultText = (result: SourceResult | null, rows: number, skipped: number) => {
    if (!result) return null;
    if (result.result.status === "exists") return tx("fileExists");
    const head = result.result.status === "restored" ? tx("fileRestored") : tx("filesSaved");
    return `${head} · ${rows.toLocaleString("en-IN")} ${tx("rowsSaved")}${skipped ? ` · ${skipped.toLocaleString("en-IN")} ${tx("rowsSkipped")}` : ""}`;
  };

  async function upload(kind: RecordKind, origin: "sheet" | "tally-xml", fileName: string, sheet: Sheet, mapping: ColumnMapping) {
    const result = await saveSheet(ctx.workspaceId, kind, origin, fileName, sheet, mapping);
    if (!result) throw new ApiError(tx("noRowsRead"), 422, "no-rows");
    return result;
  }

  async function readFile<T>(read: () => Promise<T>): Promise<T> {
    try {
      return await read();
    } catch (error) {
      throw new ApiError(error instanceof Error ? error.message : tx("somethingWrong"), 400, "file");
    }
  }

  async function choose(tile: Tile, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPending(null);
    if (tile.kind === "tally") {
      const ids = new Set<string>();
      let skipped = 0;
      await ctx.run("file:tally", async () => {
        const parsed = await readFile(() => readTallyFile(file));
        let last: SourceResult | null = null;
        for (const [kind, sheet] of Object.entries(parsed.sheets) as [RecordKind, Sheet][]) {
          last = await upload(kind, "tally-xml", file.name, sheet, suggestMapping(kind, sheet.headers));
          ids.add(last.result.sourceId);
        }
        skipped = parsed.skipped.length;
        if (!last) throw new ApiError(tx("noRowsRead"), 422, "no-rows");
        return last;
      }, result => {
        const saved = result?.workspace.sources.filter(source => ids.has(source.id)) ?? [];
        return resultText(result, saved.reduce((sum, source) => sum + source.recordCount, 0), skipped + saved.reduce((sum, source) => sum + source.skippedCount, 0));
      });
      return;
    }
    const kind = tile.kind;
    const sheet = await ctx.run(`file:${kind}`, () => readFile(() => readSheetFile(file)));
    if (!sheet) return;
    const remembered = ctx.workspace.mappings.find(memory => memory.kind === kind && sameHeaders(memory.headers, sheet.headers));
    if (remembered && !missingRequired(kind, remembered.mapping).length) {
      await save({ kind, fileName: file.name, sheet, mapping: remembered.mapping });
      return;
    }
    setPending({ kind, fileName: file.name, sheet, mapping: suggestMapping(kind, sheet.headers) });
  }

  async function save(next: Pending) {
    const result = await ctx.run(`file:${next.kind}`, () => upload(next.kind, "sheet", next.fileName, next.sheet, next.mapping), value => {
      const rows = value.workspace.sources.find(source => source.id === value.result.sourceId);
      return resultText(value, rows?.recordCount ?? 0, rows?.skippedCount ?? 0);
    });
    if (result) setPending(null);
  }

  return (
    <section className={s.view} aria-labelledby="protect-title">
      <p className={s.eyebrow}><FolderOpen size={14} aria-hidden /> {tx("savedFiles")} · {active.length}</p>
      <h1 id="protect-title" tabIndex={-1} className={s.title}>{tx("filesTitle")}</h1>
      <p className={s.lead}>{tx("filesBody")}</p>

      {ctx.canWrite ? (
        <div className={s.tiles}>
          {TILES.map(tile => {
            const Icon = tile.icon;
            const count = tile.kind === "tally"
              ? active.filter(source => source.origin === "tally-xml").length
              : active.filter(source => source.kind === tile.kind && source.origin === "sheet").length;
            const reading = ctx.busy === `file:${tile.kind}`;
            return (
              <label key={tile.kind} className={s.tile} data-done={count > 0 || undefined} data-busy={reading || undefined}>
                <input
                  type="file"
                  className={s.fileInput}
                  accept={tile.kind === "tally" ? ".xml" : ACCEPTED_FILES}
                  disabled={ctx.busy !== null}
                  onChange={event => void choose(tile, event)}
                />
                <span className={s.tileIcon} aria-hidden><Icon size={26} strokeWidth={1.8} /></span>
                <b>{tx(tile.title)}</b>
                <span className={s.tileHint}>{tx(tile.hint)}</span>
                <span className={s.tileFoot}>
                  {count > 0 ? <span className={s.tileDone}><CircleCheck size={16} aria-hidden /> {count}</span> : null}
                  <span className={s.tileButton}>{reading ? tx("reading") : tx("chooseFile")}</span>
                </span>
              </label>
            );
          })}
        </div>
      ) : null}

      {pending ? (
        <ColumnStep
          pending={pending}
          busy={ctx.busy !== null}
          onChange={mapping => setPending({ ...pending, mapping })}
          onSave={() => void save(pending)}
          onCancel={() => setPending(null)}
        />
      ) : null}

      <h2 className={s.sectionTitle}>{tx("savedFiles")} <span>{active.length}</span></h2>
      {active.length ? (
        <ul className={s.sources}>
          {active.map(source => (
            <SourceRow
              key={source.id}
              source={source}
              when={day(source.createdAt.slice(0, 10))}
              canRemove={ctx.canWrite}
              busy={ctx.busy !== null}
              onRemove={() => void ctx.run(`remove:${source.id}`, () =>
                callSupplier<{ workspace: SupplierWorkspace }>(ctx.workspaceId, "DELETE", `/api/supplier/sources/${source.id}`), () => tx("fileRemoved"))}
            />
          ))}
        </ul>
      ) : <p className={s.calm}>{tx("emptyBody")}</p>}
      {ctx.workspace.overlapping > 0 ? <p className={s.meta}>{ctx.workspace.overlapping.toLocaleString("en-IN")} {tx("overlapNote")}</p> : null}
    </section>
  );
}

function SourceRow({ source, when, canRemove, busy, onRemove }: { source: SourceView; when: string; canRemove: boolean; busy: boolean; onRemove: () => void }) {
  const { tx } = useT();
  const Icon = source.origin === "tally-xml" ? FileCode2 : TILES.find(tile => tile.kind === source.kind)?.icon ?? Receipt;
  return (
    <li className={s.source}>
      <span className={s.sourceIcon} aria-hidden><Icon size={20} /></span>
      <span className={`${s.rowText} ${s.sourceText}`}>
        <b>{source.fileName}</b>
        <span>
          {tx(KIND_TITLE[source.kind])} · {source.recordCount.toLocaleString("en-IN")} {tx("rowsSaved")}
          {source.skippedCount ? ` · ${source.skippedCount.toLocaleString("en-IN")} ${tx("rowsSkipped")}` : ""} · {when}
        </span>
      </span>
      {canRemove ? (
        <button type="button" className={s.iconButton} disabled={busy} onClick={onRemove} aria-label={`${tx("removeFile")}: ${source.fileName}`}>
          <Trash2 size={18} aria-hidden />
        </button>
      ) : null}
    </li>
  );
}

function ColumnStep({ pending, busy, onChange, onSave, onCancel }: {
  pending: Pending;
  busy: boolean;
  onChange: (mapping: ColumnMapping) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const { tx } = useT();
  const { kind, sheet, mapping } = pending;
  const missing = missingRequired(kind, mapping);
  const sample = sheet.rows[0]?.cells ?? [];
  const pick = (field: FieldKey, value: string) => {
    const next = { ...mapping };
    if (value === "") delete next[field];
    else next[field] = Number(value);
    onChange(next);
  };
  return (
    <form className={s.columns} onSubmit={event => { event.preventDefault(); if (!missing.length) onSave(); }} aria-labelledby="columns-title">
      <h2 id="columns-title" className={s.sectionTitle}>{tx("confirmColumns")} · <span className={s.mono}>{pending.fileName}</span></h2>
      <p className={s.meta}>{tx("columnsLead")} · {sheet.rows.length.toLocaleString("en-IN")} {tx("row")}</p>
      <div className={s.columnRows}>
        {KIND_FIELDS[kind].map(field => {
          const required = REQUIRED_FIELDS[kind].includes(field);
          const column = mapping[field];
          return (
            <label key={field} className={s.columnRow} data-missing={(required && column === undefined) || undefined}>
              <span className={s.columnName}>
                {FIELD_LABELS[kind][field]}{required ? " ✱" : ""}
                <small>{required ? tx("needed") : tx("optional")}</small>
              </span>
              <select value={column ?? ""} onChange={event => pick(field, event.target.value)}>
                <option value="">{required ? tx("chooseColumn") : tx("notInFile")}</option>
                {sheet.headers.map((header, index) => <option key={index} value={index}>{header || `#${index + 1}`}</option>)}
              </select>
              <span className={s.columnSample}>{column !== undefined ? sample[column] ?? "" : ""}</span>
            </label>
          );
        })}
      </div>
      <div className={s.actions}>
        <button type="submit" className={s.primary} disabled={busy || missing.length > 0}>{busy ? tx("saving") : tx("saveFile")}</button>
        <button type="button" className={s.quiet} onClick={onCancel}>{tx("cancel")}</button>
      </div>
    </form>
  );
}

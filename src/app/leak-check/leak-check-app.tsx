"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { ArrowUpRight, CircleCheck, Columns3, IndianRupee, Lock, PackageCheck, ReceiptIndianRupee, Scissors, Upload, X } from "lucide-react";
import type { Sheet } from "@/lib/supplier/sheet";
import {
  FIELD_LABELS,
  KIND_FIELDS,
  RECORD_KINDS,
  REQUIRED_FIELDS,
  importRecords,
  missingRequired,
  suggestMapping,
  type ColumnMapping,
  type FieldKey,
  type LeakRecord,
  type RecordKind,
  type RejectedRow,
} from "@/lib/supplier/leak-import";
import { runLeakCheck } from "@/lib/supplier/leak-check";
import { buildSampleFiles, sampleSettings } from "@/lib/supplier/leak-samples";
import { parseSheet } from "@/lib/supplier/sheet";
import { ACCEPTED_FILES, readSheetFile } from "./read-file";
import { Results, type Skipped } from "./results";
import s from "./leak.module.css";

type Slot = { name: string; sheet: Sheet; mapping: ColumnMapping };
type Slots = Partial<Record<RecordKind, Slot>>;
type Stage = "add" | "columns" | "results";

const TILES: Record<RecordKind, { icon: typeof PackageCheck; title: string; hint: string }> = {
  invoice: { icon: ReceiptIndianRupee, title: "What you billed", hint: "Sales register or invoice list from Tally, Zoho or Excel." },
  receipt: { icon: PackageCheck, title: "What the buyer received", hint: "Goods receipt (GRN) report. Lets us check shortage cuts." },
  deduction: { icon: Scissors, title: "What the buyer cut", hint: "Debit notes or deduction report. Lets us check every cut." },
  payment: { icon: IndianRupee, title: "What the buyer paid", hint: "Bank statement or remittance advice." },
};
const STAGE_HEADINGS: Record<Stage, string> = { add: "add-title", columns: "columns-title", results: "verdict" };
const NEEDED: RecordKind[] = ["invoice", "payment"];
const rowCount = (sheet: Sheet) => `${sheet.rows.length} row${sheet.rows.length === 1 ? "" : "s"}`;

function localToday(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function LeakCheckApp() {
  const [slots, setSlots] = useState<Slots>({});
  const [errors, setErrors] = useState<Partial<Record<RecordKind, string>>>({});
  const [busy, setBusy] = useState<RecordKind | null>(null);
  const [stage, setStage] = useState<Stage>("add");
  const [asOf, setAsOf] = useState<string | null>(null);
  const [terms, setTerms] = useState(30);
  const [disputeDays, setDisputeDays] = useState<number | null>(null);
  const [isSample, setIsSample] = useState(false);
  const shownStage = useRef(stage);

  // Each step replaces the screen, so move focus to its heading instead of losing it.
  useEffect(() => {
    if (shownStage.current === stage) return;
    shownStage.current = stage;
    document.getElementById(STAGE_HEADINGS[stage])?.focus();
  }, [stage]);

  const imported = useMemo(() => {
    const records: LeakRecord[] = [];
    const skipped: Skipped[] = [];
    for (const kind of RECORD_KINDS) {
      const slot = slots[kind];
      if (!slot || missingRequired(kind, slot.mapping).length) continue;
      const result = importRecords(kind, slot.sheet, slot.mapping, slot.name);
      records.push(...result.records);
      skipped.push(...result.rejected.map((row: RejectedRow) => ({ ...row, file: slot.name })));
    }
    return { records, skipped };
  }, [slots]);

  const report = useMemo(
    () => (stage === "results" && asOf ? runLeakCheck(imported.records, { asOf, paymentTermsDays: terms, disputeWindowDays: disputeDays }) : null),
    [stage, asOf, imported.records, terms, disputeDays],
  );

  const ready = NEEDED.every(kind => slots[kind]);
  const unmapped = RECORD_KINDS.some(kind => slots[kind] && missingRequired(kind, slots[kind]!.mapping).length);

  async function addFile(kind: RecordKind, file: File | undefined) {
    if (!file) return;
    setBusy(kind);
    setIsSample(false);
    try {
      const sheet = await readSheetFile(file);
      setSlots(prev => ({ ...prev, [kind]: { name: file.name, sheet, mapping: suggestMapping(kind, sheet.headers) } }));
      setErrors(prev => ({ ...prev, [kind]: undefined }));
    } catch (error) {
      setErrors(prev => ({ ...prev, [kind]: error instanceof Error ? error.message : "This file could not be read." }));
    } finally {
      setBusy(null);
    }
  }

  function removeFile(kind: RecordKind) {
    setSlots(prev => {
      const next = { ...prev };
      delete next[kind];
      return next;
    });
    setErrors(prev => ({ ...prev, [kind]: undefined }));
  }

  function check() {
    if (unmapped) { setStage("columns"); return; }
    setAsOf(localToday());
    setStage("results");
  }

  function trySample() {
    const today = localToday();
    const next: Slots = {};
    for (const file of buildSampleFiles(today)) {
      const sheet = parseSheet(file.text);
      next[file.kind] = { name: file.name, sheet, mapping: suggestMapping(file.kind, sheet.headers) };
    }
    setSlots(next);
    setErrors({});
    setTerms(sampleSettings.paymentTermsDays);
    setDisputeDays(sampleSettings.disputeWindowDays);
    setIsSample(true);
    setAsOf(today);
    setStage("results");
  }

  function startOver() {
    setSlots({});
    setErrors({});
    setAsOf(null);
    setIsSample(false);
    setDisputeDays(null);
    setTerms(30);
    setStage("add");
  }

  function setMapping(kind: RecordKind, field: FieldKey, value: string) {
    setSlots(prev => {
      const slot = prev[kind];
      if (!slot) return prev;
      const mapping = { ...slot.mapping };
      if (value === "") delete mapping[field];
      else mapping[field] = Number(value);
      return { ...prev, [kind]: { ...slot, mapping } };
    });
  }

  if (stage === "results" && report) {
    return (
      <Results
        report={report}
        sheets={Object.fromEntries(RECORD_KINDS.flatMap(kind => (slots[kind] ? [[slots[kind]!.name, slots[kind]!.sheet]] : [])))}
        skipped={imported.skipped}
        terms={terms}
        disputeDays={disputeDays}
        isSample={isSample}
        onTerms={setTerms}
        onDisputeDays={setDisputeDays}
        onColumns={() => setStage("columns")}
        onStartOver={startOver}
      />
    );
  }

  if (stage === "columns") {
    return (
      <section className={`${s.wrap} ${s.stage}`} aria-labelledby="columns-title">
        <p className={s.eyebrow}><Columns3 size={16} aria-hidden /> Match your columns</p>
        <h1 id="columns-title" className={s.title} tabIndex={-1}>Tell us which column is which.</h1>
        <p className={s.lead}>We guessed from the column names. Check the ones marked ✱ — the check cannot run without them.</p>
        <div className={s.mapGrid}>
          {RECORD_KINDS.filter(kind => slots[kind]).map(kind => {
            const slot = slots[kind]!;
            const missing = missingRequired(kind, slot.mapping);
            const Icon = TILES[kind].icon;
            return (
              <fieldset key={kind} className={s.mapCard} data-missing={missing.length > 0 || undefined}>
                <legend><Icon size={18} aria-hidden /> {TILES[kind].title}</legend>
                <p className={s.fileName}>{slot.name} · {rowCount(slot.sheet)}</p>
                {KIND_FIELDS[kind].map(field => {
                  const required = REQUIRED_FIELDS[kind].includes(field);
                  const index = slot.mapping[field];
                  return (
                    <label key={field} className={s.mapRow}>
                      <span>
                        {FIELD_LABELS[kind][field]} {required && <b aria-label="needed">✱</b>}
                        {index !== undefined && <small>e.g. {slot.sheet.rows.slice(0, 2).map(row => row.cells[index] || "—").join(", ")}</small>}
                      </span>
                      <select value={index ?? ""} onChange={event => setMapping(kind, field, event.target.value)} aria-invalid={required && index === undefined}>
                        <option value="">{required ? "Choose a column" : "Not in this file"}</option>
                        {slot.sheet.headers.map((header, i) => <option key={`${header}-${i}`} value={i}>{header}</option>)}
                      </select>
                    </label>
                  );
                })}
              </fieldset>
            );
          })}
        </div>
        <div className={s.bar}>
          <button type="button" className={s.primary} onClick={check} disabled={unmapped}>Check my files</button>
          <button type="button" className={s.quiet} onClick={() => setStage(asOf ? "results" : "add")}>Back</button>
          {unmapped && <p className={s.hint} role="status">Choose a column for every ✱ field first.</p>}
        </div>
      </section>
    );
  }

  return (
    <section className={`${s.wrap} ${s.stage}`} aria-labelledby="add-title">
      <p className={s.eyebrow}><Lock size={15} aria-hidden /> Your files stay in this browser tab</p>
      <h1 id="add-title" className={s.title} tabIndex={-1}>Find the money your buyers didn’t pay.</h1>
      <p className={s.lead}>Add the files you already export. Leak Check matches every invoice to what the buyer received, cut and paid — and shows you only what needs you.</p>
      <div className={s.tiles}>
        {RECORD_KINDS.map(kind => (
          <FileTile key={kind} kind={kind} slot={slots[kind]} error={errors[kind]} busy={busy === kind} onFile={file => addFile(kind, file)} onRemove={() => removeFile(kind)} />
        ))}
      </div>
      <div className={s.bar}>
        <button type="button" className={s.primary} onClick={check} disabled={!ready || busy !== null}>Check my files <ArrowUpRight size={18} aria-hidden /></button>
        <button type="button" className={s.quiet} onClick={trySample}>Try with sample files</button>
        {!ready && <p className={s.hint}>Add what you billed and what the buyer paid to start.</p>}
      </div>
      <p className={s.privacy}><Lock size={14} aria-hidden /> Nothing is uploaded. Files are read inside this tab and cleared when you close it or press Start over.</p>
    </section>
  );
}

function FileTile({ kind, slot, error, busy, onFile, onRemove }: {
  kind: RecordKind;
  slot: Slot | undefined;
  error: string | undefined;
  busy: boolean;
  onFile: (file: File | undefined) => void;
  onRemove: () => void;
}) {
  const [over, setOver] = useState(false);
  const tile = TILES[kind];
  const Icon = tile.icon;
  const state = error ? "error" : slot ? "loaded" : busy ? "busy" : "empty";
  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setOver(false);
    onFile(event.dataTransfer.files[0]);
  };
  return (
    <div className={s.tile} data-state={state} data-over={over || undefined} data-needed={NEEDED.includes(kind) || undefined}>
      <label
        className={s.drop}
        onDragOver={event => { event.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        <span className={s.tileTop}>
          <span className={s.tileIcon}>{slot ? <CircleCheck size={26} aria-hidden /> : <Icon size={26} aria-hidden />}</span>
          <span className={s.tag}>{NEEDED.includes(kind) ? "Needed" : "Optional"}</span>
        </span>
        <span className={s.tileTitle}>{tile.title}</span>
        <span className={s.tileHint}>{tile.hint}</span>
        <span className={s.tileStatus} aria-live="polite">
          {busy ? "Reading…" : error ? error : slot ? `${slot.name} · ${rowCount(slot.sheet)}` : <><Upload size={14} aria-hidden /> Choose a file or drop it here</>}
        </span>
        <input
          className={s.fileInput}
          type="file"
          accept={ACCEPTED_FILES}
          aria-label={`Add ${tile.title.toLowerCase()} file`}
          onChange={event => { onFile(event.target.files?.[0]); event.target.value = ""; }}
        />
      </label>
      {slot && <button type="button" className={s.remove} onClick={onRemove} aria-label={`Remove ${slot.name}`}><X size={16} aria-hidden /></button>}
    </div>
  );
}

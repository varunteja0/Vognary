"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CircleAlert, CircleCheck, CircleDashed, Columns3, Download, Hourglass, RotateCcw, TriangleAlert } from "lucide-react";
import type { Sheet } from "@/lib/supplier/sheet";
import { formatDay, formatRupees, type Finding, type InvoiceStatus, type InvoiceSummary, type LeakReport } from "@/lib/supplier/leak-check";
import type { SourceRef } from "@/lib/supplier/leak-import";
import s from "./leak.module.css";

const ZERO = BigInt(0);
const HUNDRED = BigInt(100);

export type Skipped = { file: string; line: number; reason: string };
type Filter = "all" | "red" | "yellow" | "waiting" | "no-data" | "paid-right";

const KIND_WORDS: Record<SourceRef["kind"], string> = { invoice: "Billed", receipt: "Received", deduction: "Cut", payment: "Paid" };
const STATUS_WORDS: Record<InvoiceStatus, string> = { missing: "Money missing", check: "Check this", "no-data": "Can’t tell yet", waiting: "Not due yet", "paid-right": "Paid right" };

const LINK_WORDS: Record<InvoiceSummary["links"][number]["method"], string> = { po: "PO", grn: "goods receipt", narration: "narration", amount: "amount", digits: "digits" };
const linkNote = (invoice: InvoiceSummary) =>
  invoice.links.length ? `matched by ${[...new Set(invoice.links.map(l => LINK_WORDS[l.method]))].join(", ")}` : null;

function pendingWhy(invoice: InvoiceSummary, coverage: LeakReport["coverage"]): string {
  if (invoice.pending === "unlinked") return "An unlinked payment may cover it";
  if (coverage.datesMissing) return "Payment dates missing";
  return coverage.paymentsThrough ? "No dated payment for this buyer through the due date" : "No payments file";
}

function StatusIcon({ status, size = 18 }: { status: InvoiceStatus; size?: number }) {
  if (status === "missing") return <CircleAlert size={size} aria-hidden />;
  if (status === "check") return <TriangleAlert size={size} aria-hidden />;
  if (status === "waiting") return <Hourglass size={size} aria-hidden />;
  if (status === "no-data") return <CircleDashed size={size} aria-hidden />;
  return <CircleCheck size={size} aria-hidden />;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, "\"\"")}"` : safe;
}
const plainRupees = (paise: bigint) => `${paise / HUNDRED}.${(paise % HUNDRED).toString().padStart(2, "0")}`;

function downloadFindings(report: LeakReport, isSample: boolean) {
  const rows = [
    ["Status", "Amount (INR)", "Invoice", "Buyer", "What happened", "Details", "What to do", "Dispute by", "Proof rows"],
    ...report.findings.map(f => [
      `${isSample ? "Synthetic example: " : ""}${f.tone === "red" ? "Looks missing" : "Check this"}`,
      plainRupees(f.amount),
      f.invoiceNo,
      f.buyer ?? "",
      f.title,
      f.detail,
      f.action,
      f.deadline ?? "",
      f.sources.map(src => `${src.file} row ${src.line}`).join("; "),
    ]),
  ];
  const blob = new Blob([`\uFEFF${rows.map(r => r.map(csvCell).join(",")).join("\r\n")}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${isSample ? "sample-" : ""}leak-check-${report.asOf}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function Deadline({ finding }: { finding: Finding }) {
  const { daysLeft, daysLate } = finding;
  if (daysLeft !== null) {
    if (daysLeft < 0) return <span className={s.clock} data-urgent>Dispute window closed</span>;
    if (daysLeft === 0) return <span className={s.clock} data-urgent>Last day to dispute</span>;
    return <span className={s.clock} data-urgent={daysLeft <= 7 || undefined}>{plural(daysLeft, "day")} left to dispute</span>;
  }
  if (daysLate !== null) return <span className={s.clock} data-urgent>{plural(daysLate, "day")} late</span>;
  return null;
}

function Proof({ sources, rows }: { sources: SourceRef[]; rows: Map<string, { headers: string[]; cells: string[] }> }) {
  return (
    <ol className={s.proof}>
      {sources.map(src => {
        const row = rows.get(`${src.file}#${src.line}`);
        return (
          <li key={`${src.file}#${src.line}`}>
            <p><b>{KIND_WORDS[src.kind]}</b> <span>{src.file} · row {src.line}</span></p>
            {row && (
              <dl>
                {row.headers.map((header, i) => (row.cells[i] ? <div key={`${header}-${i}`}><dt>{header}</dt><dd>{row.cells[i]}</dd></div> : null))}
              </dl>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function FindingCard({ finding, rows }: { finding: Finding; rows: Map<string, { headers: string[]; cells: string[] }> }) {
  const status: InvoiceStatus = finding.tone === "red" ? "missing" : "check";
  return (
    <article className={s.finding} data-tone={finding.tone}>
      <div className={s.findingTop}>
        <span className={s.badge}><StatusIcon status={status} size={15} />{STATUS_WORDS[status]}</span>
        <Deadline finding={finding} />
      </div>
      <div className={s.findingHead}>
        <strong className={s.amount}>{formatRupees(finding.amount)}</strong>
        <div>
          <h3>{finding.title}</h3>
          <p className={s.meta}>{finding.invoiceNo}{finding.buyer ? ` · ${finding.buyer}` : ""}</p>
        </div>
      </div>
      <p className={s.detail}>{finding.detail}</p>
      <p className={s.todo}><b>What to do</b>{finding.action}</p>
      <details className={s.proofBox}>
        <summary>See proof · {plural(finding.sources.length, "row")}</summary>
        <Proof sources={finding.sources} rows={rows} />
      </details>
    </article>
  );
}

function NumberField({ label, value, onChange, optional, help }: { label: string; value: number | null; onChange: (n: number | null) => void; optional?: boolean; help: string }) {
  const [text, setText] = useState(value === null ? "" : String(value));
  const id = label.replace(/\W+/g, "-").toLowerCase();
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      <span className={s.days}>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={1}
          max={365}
          value={text}
          placeholder={optional ? "?" : undefined}
          aria-describedby={`${id}-help`}
          onChange={event => {
            const next = event.target.value;
            setText(next);
            if (next === "" && optional) return onChange(null);
            const n = Number.parseInt(next, 10);
            if (Number.isFinite(n) && n >= 1 && n <= 365) onChange(n);
          }}
        />
        days
      </span>
      <small id={`${id}-help`}>{help}</small>
    </div>
  );
}

export function Results({ report, sheets, skipped, terms, disputeDays, isSample, onTerms, onDisputeDays, onColumns, onStartOver }: {
  report: LeakReport;
  sheets: Record<string, Sheet>;
  skipped: Skipped[];
  terms: number;
  disputeDays: number | null;
  isSample: boolean;
  onTerms?: (n: number) => void;
  onDisputeDays?: (n: number | null) => void;
  onColumns?: () => void;
  onStartOver?: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [buyer, setBuyer] = useState("");
  const { totals, findings, invoices } = report;

  const rows = useMemo(() => {
    const map = new Map<string, { headers: string[]; cells: string[] }>();
    for (const [file, sheet] of Object.entries(sheets)) for (const row of sheet.rows) map.set(`${file}#${row.line}`, { headers: sheet.headers, cells: row.cells });
    return map;
  }, [sheets]);

  const byBuyer = <T extends { buyer: string | null }>(items: T[]) => (buyer ? items.filter(i => (i.buyer ?? "Buyer not named") === buyer) : items);
  const shownFindings = byBuyer(findings).filter(f => filter === "all" || f.tone === filter);
  const compact = isSample && !onStartOver && filter === "all" && !buyer && shownFindings.length > 3;
  const shownInvoices = byBuyer(invoices).filter(i => i.status === filter);
  const count = (tone: "red" | "yellow") => findings.filter(f => f.tone === tone).length;
  const paidRightTotal = invoices.filter(i => i.status === "paid-right").reduce((a, i) => a + i.billed, ZERO);

  const legend: { key: Filter; status: InvoiceStatus; label: string; sub: string }[] = [
    { key: "red", status: "missing", label: STATUS_WORDS.missing, sub: `${formatRupees(totals.red)} · ${plural(count("red"), "finding")}` },
    { key: "yellow", status: "check", label: STATUS_WORDS.check, sub: `${formatRupees(totals.yellow)} · ${plural(count("yellow"), "finding")}` },
    { key: "waiting", status: "waiting", label: STATUS_WORDS.waiting, sub: `${formatRupees(totals.waiting)} · ${plural(totals.byStatus.waiting, "invoice")}` },
    ...(totals.byStatus["no-data"] ? [{ key: "no-data" as const, status: "no-data" as const, label: STATUS_WORDS["no-data"], sub: `${formatRupees(totals.unverified)} · ${plural(totals.byStatus["no-data"], "invoice")}` }] : []),
    { key: "paid-right", status: "paid-right", label: STATUS_WORDS["paid-right"], sub: `${formatRupees(paidRightTotal)} · ${plural(totals.byStatus["paid-right"], "invoice")}` },
  ];

  return (
    <div className={`${s.wrap} ${s.results}`}>
      {isSample && <p className={s.sampleNote} role="note">Sample files with made-up buyers and amounts. {onStartOver ? "Press Start over to check your own files." : "No uploads. Open “See proof” to inspect a source row. These are not customer recoveries."}</p>}
      <section className={s.verdictBlock} aria-labelledby="verdict">
        <p className={s.eyebrow}>Checked {formatDay(report.asOf)} · {plural(totals.invoiceCount, "invoice")} · {formatRupees(totals.billed)} billed</p>
        {totals.invoiceCount === 0 ? (
          <h1 id="verdict" className={s.verdict} tabIndex={-1}>No invoices could be read.</h1>
        ) : totals.red > ZERO ? (
          <h1 id="verdict" className={s.verdict} tabIndex={-1}><span className={s.missing}>{formatRupees(totals.red)}</span> looks missing.</h1>
        ) : totals.unverified > ZERO ? (
          <h1 id="verdict" className={s.verdict} tabIndex={-1}>Can’t tell yet.</h1>
        ) : (
          <h1 id="verdict" className={s.verdict} tabIndex={-1}>Nothing looks missing.</h1>
        )}
        <p className={s.lead}>
          {totals.invoiceCount === 0
            ? "Check that the columns are matched, then try again."
            : [
                totals.yellow > ZERO ? `${formatRupees(totals.yellow)} more needs a check.` : "",
                totals.waiting > ZERO ? `${formatRupees(totals.waiting)} is not due yet.` : "",
                totals.unverified > ZERO ? `${formatRupees(totals.unverified)} is unverified. ${report.coverage.datesMissing ? "Add payment dates to check the balance." : "Check payment dates and invoice references."}` : "",
                `${plural(totals.byStatus["paid-right"], "invoice")} paid right.`,
              ].filter(Boolean).join(" ")}
        </p>

        <div
          className={s.ribbon}
          role="img"
          aria-label={`Each block is one invoice, sized by amount: ${(["missing", "check", "no-data", "waiting", "paid-right"] as const).filter(st => totals.byStatus[st]).map(st => `${totals.byStatus[st]} ${STATUS_WORDS[st].toLowerCase()}`).join(", ")}.`}
        >
          {invoices.map(invoice => (
            <span key={invoice.key} data-status={invoice.status} style={{ flexGrow: Number(invoice.billed / HUNDRED) }} title={`${invoice.invoiceNo} · ${formatRupees(invoice.billed)} · ${STATUS_WORDS[invoice.status]}`} />
          ))}
        </div>
        <div className={s.legend} role="group" aria-label="Show">
          {legend.map(item => (
            <button key={item.key} type="button" data-status={item.status} aria-pressed={filter === item.key} onClick={() => setFilter(filter === item.key ? "all" : item.key)}>
              <StatusIcon status={item.status} />
              <span><b>{item.label}</b><small>{item.sub}</small></span>
            </button>
          ))}
        </div>
      </section>

      <div className={s.board}>
        <section className={s.list} aria-labelledby="list-title">
          <div className={s.listHead}>
            <h2 id="list-title">{filter === "all" ? "What needs you" : filter === "red" || filter === "yellow" ? STATUS_WORDS[filter === "red" ? "missing" : "check"] : STATUS_WORDS[filter]}</h2>
            <span className={s.listTools}>
              {filter !== "all" && <button type="button" className={s.quiet} onClick={() => setFilter("all")}>Show all</button>}
              <label className={s.buyerPick}>
                <span className={s.visuallyHidden}>Buyer</span>
                <select value={buyer} onChange={event => setBuyer(event.target.value)}>
                  <option value="">All buyers</option>
                  {report.buyers.map(b => <option key={b.buyer} value={b.buyer}>{b.buyer}</option>)}
                </select>
              </label>
            </span>
          </div>

          {filter === "waiting" || filter === "no-data" || filter === "paid-right" ? (
            shownInvoices.length ? (
              <table className={s.invoices}>
                <thead><tr><th scope="col">Invoice</th><th scope="col">Billed</th><th scope="col">Cut</th><th scope="col">Paid</th><th scope="col">{filter === "waiting" ? "Due" : filter === "no-data" ? "Why" : "Buyer"}</th></tr></thead>
                <tbody>
                  {shownInvoices.map(i => (
                    <tr key={i.key}>
                      <th scope="row">{i.invoiceNo}{linkNote(i) && <small>{linkNote(i)}</small>}</th>
                      <td>{formatRupees(i.billed)}</td>
                      <td>{formatRupees(i.cut)}</td>
                      <td>{formatRupees(i.paid)}</td>
                      <td>{filter === "waiting" ? formatDay(i.dueDate) : filter === "no-data" ? pendingWhy(i, report.coverage) : i.buyer ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className={s.empty}>No invoices in this group{buyer ? " for this buyer" : ""}. Choose another group above.</p>
          ) : shownFindings.length ? (
            <div className={s.findings}>
              {(compact ? shownFindings.slice(0, 3) : shownFindings).map(f => <FindingCard key={f.id} finding={f} rows={rows} />)}
              {compact && <details>
                <summary>Show {shownFindings.length - 3} more sample findings</summary>
                <div className={s.findings}>{shownFindings.slice(3).map(f => <FindingCard key={f.id} finding={f} rows={rows} />)}</div>
              </details>}
            </div>
          ) : (
            <p className={s.empty}>{!findings.length && totals.invoiceCount > 0
              ? totals.unverified > ZERO ? "Choose “Can’t tell yet” above to see which invoices need evidence."
                : totals.waiting > ZERO ? "Some invoices are not due yet." : "No differences found in the available records."
              : `Nothing in this group${buyer ? " for this buyer" : ""}. Choose another group above.`}</p>
          )}
        </section>

        <aside className={s.side} aria-label="Settings and summary">
          {onTerms && onDisputeDays ? <section className={s.panel} aria-labelledby="terms-title">
            <h2 id="terms-title">Your terms</h2>
            <NumberField label="Buyer pays within" value={terms} onChange={n => n !== null && onTerms(n)} help="Days after the invoice date. Invoices younger than this are not due yet." />
            <NumberField label="Disputes allowed within" value={disputeDays} optional onChange={onDisputeDays} help="Days after a cut or short payment. Leave blank if you don’t know; deadlines appear once it is set." />
          </section> : <section className={s.panel} aria-labelledby="terms-title">
            <h2 id="terms-title">Sample terms</h2>
            <p>Payment due in {terms} days. Dispute window: {disputeDays} days.</p>
          </section>}

          {report.causes.length > 0 && (
            <section className={s.panel} aria-labelledby="causes-title">
              <h2 id="causes-title">Where it goes</h2>
              <ul className={s.causes}>
                {report.causes.map(c => (
                  <li key={c.id} data-tone={c.tone}>
                    <span>{c.label}</span>
                    <b>{formatRupees(c.amount)}</b>
                    <i style={{ inlineSize: `${Math.max(2, Math.round((Number(c.amount) / Number(report.causes[0].amount)) * 100))}%` }} aria-hidden />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {report.buyers.length > 0 && (
            <section className={s.panel} aria-labelledby="buyers-title">
              <h2 id="buyers-title">By buyer</h2>
              <table className={s.buyers}>
                <thead><tr><th scope="col">Buyer</th><th scope="col">Missing</th><th scope="col">Check</th></tr></thead>
                <tbody>
                  {report.buyers.map(b => (
                    <tr key={b.buyer}><th scope="row">{b.buyer}<small>{plural(b.invoices, "invoice")}</small></th><td>{formatRupees(b.red)}</td><td>{formatRupees(b.yellow)}</td></tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          <section className={s.panel} aria-labelledby="notes-title">
            <h2 id="notes-title">Good to know</h2>
            <ul className={s.notes}>
              {totals.receivedCoverage === 0 && <li>Add the buyer’s goods receipt report to check shortage cuts against what they recorded.</li>}
              {totals.tax > ZERO && <li>{formatRupees(totals.tax)} of tax withheld is not counted as missing. Match it to your TDS/TCS certificates.</li>}
              {report.numberOnlyMatches > 0 && <li>{plural(report.numberOnlyMatches, "row")} matched an invoice by its digits only, because the buyer dropped the prefix. Open See proof to confirm.</li>}
              {totals.unverified > ZERO && <li>Unverified balances are not counted as missing. Check each buyer’s payment records through the due date.</li>}
              {report.coverage.datesMissing && <li>Your payments file has no dates. We counted the credits but cannot tell how current the file is.</li>}
              {report.inferredLinks > 0 && <li>{plural(report.inferredLinks, "row")} had no usable invoice number, so we matched {report.inferredLinks === 1 ? "it" : "them"} by PO, goods receipt, bank narration or a unique amount. Each one says how it was matched.</li>}
              {totals.unmatchedPaid > ZERO && <li>{formatRupees(totals.unmatchedPaid)} of payments could not be linked to an invoice in your file.</li>}
              <li>{isSample ? "The amounts come from fictional sample records." : "The amounts come from your files."}</li>
            </ul>
            {skipped.length > 0 && (
              <details className={s.skipped}>
                <summary>{plural(skipped.length, "row")} skipped</summary>
                <ul>{skipped.map(row => <li key={`${row.file}#${row.line}`}><span>{row.file} · row {row.line}</span>{row.reason}</li>)}</ul>
              </details>
            )}
          </section>

          <div className={s.sideActions}>
            <button type="button" className={s.primary} onClick={() => downloadFindings(report, isSample)} disabled={findings.length === 0}><Download size={17} aria-hidden /> Download findings</button>
            {onColumns && <button type="button" className={s.quiet} onClick={onColumns}><Columns3 size={17} aria-hidden /> Check columns</button>}
            {onStartOver && <button type="button" className={s.quiet} onClick={onStartOver}><RotateCcw size={17} aria-hidden /> Start over</button>}
          </div>
          {onStartOver ? <>
            <a className={s.cta} href="/protect">Check every payment run, not just this one. <b>Open your workspace <ArrowUpRight size={16} aria-hidden /></b></a>
            <a className={s.navLink} href="/shortages#pilot">No workspace yet? Talk to us</a>
          </> : <Link className={s.cta} href="/#review">Follow a sample deduction <b>Review the shipment <ArrowUpRight size={16} aria-hidden /></b></Link>}
        </aside>
      </div>
    </div>
  );
}

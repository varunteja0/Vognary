"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleSlash,
  CircleX,
  Contrast,
  Copy,
  Download,
  ExternalLink,
  History,
  ReceiptIndianRupee,
  Send,
  Stamp as StampIcon,
  StickyNote,
  UserRound,
} from "lucide-react";
import type { CaseStatus } from "@/lib/supplier/digest";
import { draftDispute } from "@/lib/supplier/dispute";
import { findingText, type UiKey } from "@/lib/supplier/i18n";
import { formatRupees } from "@/lib/supplier/leak-check";
import type { CaseAction, CaseEvent, CaseView, SupplierWorkspace } from "@/lib/supplier/workspace-types";
import { callSupplier, parseRupees } from "./api";
import { PHOTO_KEY, type Ctx } from "./store";
import { formatWhen, ProofList, Stamp, STATUS_KEY, useT } from "./ui";
import s from "./protect.module.css";

const CLOSED: readonly CaseStatus[] = ["accepted", "partial", "rejected"];

export function CasesView({ ctx, caseId, onCase }: { ctx: Ctx; caseId: string | null; onCase: (caseId: string) => void }) {
  const { tx } = useT();
  const item = caseId ? ctx.workspace.cases.find(entry => entry.id === caseId) : undefined;
  if (caseId && item) return <CaseDetail key={item.id} ctx={ctx} item={item} onCase={onCase} />;
  const groups: { key: UiKey; items: CaseView[] }[] = [
    { key: "needsYou", items: ctx.workspace.cases.filter(entry => entry.status === "open") },
    { key: "waitingBuyer", items: ctx.workspace.cases.filter(entry => entry.status === "sent") },
    { key: "closedCases", items: ctx.workspace.cases.filter(entry => CLOSED.includes(entry.status)) },
  ];

  return (
    <section className={s.view} aria-labelledby="protect-title">
      <p className={s.eyebrow}><StampIcon size={14} aria-hidden /> {ctx.workspace.cases.length} {tx("casesCount")}</p>
      <h1 id="protect-title" tabIndex={-1} className={s.title}>{tx("navCases")}</h1>
      <p className={s.lead}>{tx("casesLead")}</p>
      {ctx.workspace.cases.length === 0 ? <p className={s.calm}>{tx("noCases")}</p> : null}
      {groups.filter(group => group.items.length).map(group => (
        <section key={group.key} className={s.caseGroup} aria-label={tx(group.key)}>
          <h2 className={s.sectionTitle}>{tx(group.key)} <span>{group.items.length}</span></h2>
          <ul className={s.caseList}>
            {group.items.map(entry => <CaseRow key={entry.id} item={entry} />)}
          </ul>
        </section>
      ))}
    </section>
  );
}

function CaseRow({ item }: { item: CaseView }) {
  const { lang, tx, day } = useT();
  const text = findingText(item.finding, lang);
  return (
    <li>
      <a className={s.caseRow} href={`#cases/${item.id}`}>
        <Stamp status={item.status} recovered={item.recovered > BigInt(0)} />
        <span className={s.caseAmount}>{formatRupees(item.finding.amount)}</span>
        <span className={s.rowText}>
          <b>{text.title}</b>
          <span>{[item.finding.buyer, `${tx("invoice")} ${item.finding.invoiceNo}`].filter(Boolean).join(" · ")}</span>
        </span>
        <span className={s.caseWho}>
          {item.assignee ? <span><UserRound size={14} aria-hidden /> {item.assignee}</span> : null}
          {item.followUpOn ? <span><CalendarClock size={14} aria-hidden /> {day(item.followUpOn)}</span> : null}
        </span>
        <ChevronRight size={18} aria-hidden className={s.caseChevron} />
      </a>
    </li>
  );
}

type Step = { key: UiKey; state: "done" | "now" | "todo" | "stopped"; note: string | null };

function chaseSteps(item: CaseView, tx: (key: UiKey) => string, when: (iso: string) => string): Step[] {
  const closed = CLOSED.includes(item.status);
  const back = item.recovered > BigInt(0);
  return [
    { key: "stepFound", state: "done", note: when(item.openedAt) },
    { key: "stepSent", state: item.sentAt ? "done" : "now", note: item.sentAt ? when(item.sentAt) : null },
    { key: "stepAnswer", state: closed ? "done" : item.status === "sent" ? "now" : "todo", note: closed ? tx(STATUS_KEY[item.status]) : null },
    {
      key: "stepBack",
      state: back ? "done" : item.status === "rejected" ? "stopped" : closed ? "now" : "todo",
      note: back ? formatRupees(item.recovered) : null,
    },
  ];
}

function CaseDetail({ ctx, item, onCase }: { ctx: Ctx; item: CaseView; onCase: (caseId: string) => void }) {
  const { lang, tx, day } = useT();
  const text = findingText(item.finding, lang);
  const letter = draftDispute(item.finding, { businessName: ctx.workspace.settings.businessName || null, asOf: ctx.workspace.asOf });
  const [copied, setCopied] = useState(false);
  const [choice, setChoice] = useState<"accepted" | "partial" | "rejected" | null>(null);
  const [agreed, setAgreed] = useState("");
  const [agreedError, setAgreedError] = useState(false);
  const [assignee, setAssignee] = useState(item.assignee ?? "");
  const [followUpOn, setFollowUpOn] = useState(item.followUpOn ?? "");
  const [note, setNote] = useState("");
  const busyHere = ctx.busy === `case:${item.id}`;
  const dispatches = ctx.workspace.dispatches.filter(entry => entry.invoiceKey === item.invoiceKey);
  const packet = `/api/supplier/cases/${item.id}/packet`;
  const steps = chaseSteps(item, tx, iso => formatWhen(lang, iso));
  const focusNext = useRef(false);

  // The pressed button is gone once the saved case renders; keep keyboard focus on the next step.
  useEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    (document.getElementById("case-next") ?? document.getElementById("protect-title"))?.focus();
  }, [item.version]);

  async function act(action: CaseAction, done: UiKey, stamp = false) {
    focusNext.current = true;
    const result = await ctx.run(`case:${item.id}`, () =>
      callSupplier<{ case: CaseView; workspace: SupplierWorkspace }>(ctx.workspaceId, "PATCH", `/api/supplier/cases/${item.id}`, { version: item.version, action }),
    () => tx(done));
    if (!result) focusNext.current = false;
    if (result && stamp) onCase(item.id);
    return result;
  }

  async function copyLetter() {
    try {
      await navigator.clipboard.writeText(`${letter.subject}\n\n${letter.body}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  async function saveOutcome() {
    if (!choice) return;
    if (choice === "partial") {
      const paise = parseRupees(agreed);
      if (paise === null || paise <= BigInt(0) || paise >= item.finding.amount) {
        setAgreedError(true);
        return;
      }
      setAgreedError(false);
      await act({ type: "outcome", status: "partial", agreed: paise }, "answerSaved", true);
      return;
    }
    await act({ type: "outcome", status: choice }, "answerSaved", true);
  }

  return (
    <section className={s.view} aria-labelledby="protect-title">
      <a className={s.back} href="#cases"><ChevronLeft size={18} aria-hidden /> {tx("backToCases")}</a>
      <div className={s.caseHead}>
        <div>
          <p className={s.eyebrow}>{[item.finding.buyer, `${tx("invoice")} ${item.finding.invoiceNo}`, item.finding.place].filter(Boolean).join(" · ")}</p>
          <h1 id="protect-title" tabIndex={-1} className={s.caseTitle}>
            <span className={s.verdictAmount}>{formatRupees(item.finding.amount)}</span> {text.title}
          </h1>
        </div>
        <div className={s.bigStamp}>
          <Stamp status={item.status} recovered={item.recovered > BigInt(0)} thump={ctx.thump === item.id} />
        </div>
      </div>

      <ol className={s.chase} aria-label={tx("navCases")}>
        {steps.map(step => (
          <li key={step.key} data-state={step.state}>
            <span className={s.chaseDot} aria-hidden>
              {step.state === "done" ? <CircleCheck size={18} /> : step.state === "stopped" ? <CircleSlash size={18} /> : null}
            </span>
            <b>{tx(step.key)}</b>
            {step.note ? <span>{step.note}</span> : null}
          </li>
        ))}
      </ol>

      <div className={s.caseGrid}>
        <div className={s.caseMain}>
          {item.status === "open" ? (
            <div id="case-next" tabIndex={-1} className={s.nextStep}>
              <h2 className={s.sectionTitle}>{tx("doThisFirst")}</h2>
              <p>{tx("sendFirst")}</p>
              <div className={s.actions}>
                <button type="button" className={s.quiet} onClick={copyLetter}><Copy size={16} aria-hidden /> {copied ? tx("copied") : tx("copyLetter")}</button>
                <a className={s.quiet} href={packet} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden /> {tx("openPacket")}</a>
                <a className={s.quiet} href={`${packet}?download=1`}><Download size={16} aria-hidden /> {tx("downloadPacket")}</a>
                {ctx.canWrite ? (
                  <button type="button" className={s.primary} disabled={ctx.busy !== null} onClick={() => act({ type: "sent" }, "markedSent", true)}>
                    <Send size={18} aria-hidden /> {tx("markSent")}
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          {item.status === "sent" && ctx.canWrite ? (
            <form id="case-next" tabIndex={-1} className={s.nextStep} onSubmit={event => { event.preventDefault(); void saveOutcome(); }}>
              <fieldset className={s.outcomes}>
                <legend className={s.sectionTitle}>{tx("recordOutcome")}</legend>
                {([
                  ["accepted", CircleCheck],
                  ["partial", Contrast],
                  ["rejected", CircleX],
                ] as const).map(([status, Icon]) => (
                  <label key={status} data-outcome={status}>
                    <input type="radio" name="outcome" value={status} checked={choice === status} onChange={() => setChoice(status)} />
                    <Icon size={22} aria-hidden /> {tx(STATUS_KEY[status])}
                  </label>
                ))}
              </fieldset>
              {choice === "partial" ? (
                <label className={s.field}>
                  <span>{tx("agreedAmount")}</span>
                  <input
                    inputMode="decimal"
                    value={agreed}
                    onChange={event => setAgreed(event.target.value)}
                    aria-invalid={agreedError || undefined}
                    aria-describedby={agreedError ? "agreed-error" : undefined}
                  />
                  {agreedError ? <small id="agreed-error" className={s.fieldError}>{tx("amountInvalid")}</small> : null}
                </label>
              ) : null}
              <div className={s.actions}>
                <button type="submit" className={s.primary} disabled={!choice || ctx.busy !== null}>{busyHere ? tx("saving") : tx("save")}</button>
                <a className={s.quiet} href={packet} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden /> {tx("openPacket")}</a>
              </div>
            </form>
          ) : null}

          {item.status !== "open" ? (
            <div className={s.recovery} data-found={item.recovered > BigInt(0) || undefined}>
              <h2 className={s.sectionTitle}><ReceiptIndianRupee size={18} aria-hidden /> {tx("recovery")}</h2>
              {item.agreed !== null ? <p className={s.meta}>{tx("statusPartial")}: {formatRupees(item.agreed)}</p> : null}
              {item.recovered > BigInt(0) ? (
                <>
                  <p className={s.recoveryLine}><b>{formatRupees(item.recovered)}</b> {tx("recoveryFound")}</p>
                  <ul className={s.proof}>
                    {item.recoveredRows.map(row => <li key={`${row.kind}:${row.file}:${row.line}`}>{row.file} <span>{tx("row")} {row.line}</span></li>)}
                  </ul>
                </>
              ) : item.status === "rejected" ? null : <p className={s.calm}>{tx("recoveryNone")}</p>}
            </div>
          ) : null}

          <details className={s.letter} open={item.status === "open"}>
            <summary>{tx("disputeLetter")}</summary>
            <p className={s.letterSubject}>{letter.subject}</p>
            <pre className={s.letterBody}>{letter.body}</pre>
            <button type="button" className={s.quiet} onClick={copyLetter}><Copy size={16} aria-hidden /> {copied ? tx("copied") : tx("copyLetter")}</button>
          </details>

          <div className={s.findingFacts}>
            <p className={s.detail}>{text.detail}</p>
            <p className={s.todo}><b>{tx("whatToDo")}</b>{text.action}</p>
            <ProofList finding={item.finding} />
          </div>

          {dispatches.length ? (
            <div className={s.photos}>
              <h2 className={s.sectionTitle}>{tx("photos")}</h2>
              {dispatches.map(entry => (
                <div key={entry.id} className={s.thumbs}>
                  {entry.photos.map(role => (
                    // Photos come from our own authenticated route; next/image cannot forward the session.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={role} src={`/api/supplier/dispatches/${entry.id}/photos/${role}`} alt={`${tx(PHOTO_KEY[role])} · ${entry.invoiceNo}`} loading="lazy" width={96} height={72} />
                  ))}
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <aside className={s.caseSide}>
          {ctx.canWrite ? (
            <form className={s.sideBox} onSubmit={event => {
              event.preventDefault();
              void act({ type: "assign", assignee: assignee.trim() || null, followUpOn: followUpOn || null }, "saved");
            }}>
              <label className={s.field}>
                <span><UserRound size={16} aria-hidden /> {tx("assignee")}</span>
                <input value={assignee} maxLength={80} placeholder={tx("unassigned")} onChange={event => setAssignee(event.target.value)} />
              </label>
              <label className={s.field}>
                <span><CalendarClock size={16} aria-hidden /> {tx("followUp")}</span>
                <input type="date" value={followUpOn} onChange={event => setFollowUpOn(event.target.value)} />
              </label>
              <button type="submit" className={s.quiet} disabled={ctx.busy !== null}>{tx("save")}</button>
            </form>
          ) : null}

          {ctx.canWrite ? (
            <form className={s.sideBox} onSubmit={async event => {
              event.preventDefault();
              if (!note.trim()) return;
              if (await act({ type: "note", text: note.trim() }, "saved")) setNote("");
            }}>
              <label className={s.field}>
                <span><StickyNote size={16} aria-hidden /> {tx("addNote")}</span>
                <textarea value={note} maxLength={1000} rows={3} placeholder={tx("notePlaceholder")} onChange={event => setNote(event.target.value)} />
              </label>
              <button type="submit" className={s.quiet} disabled={ctx.busy !== null || !note.trim()}>{tx("addNote")}</button>
            </form>
          ) : null}

          <section className={s.sideBox} aria-labelledby="history-title">
            <h2 id="history-title" className={s.sectionTitle}><History size={16} aria-hidden /> {tx("history")}</h2>
            <ol className={s.history}>
              {[...item.events].reverse().map((event, index) => (
                <li key={`${event.at}-${index}`} data-kind={event.kind}>
                  <b>{eventText(event, tx)}</b>
                  <time dateTime={event.at}>{formatWhen(lang, event.at)}</time>
                </li>
              ))}
            </ol>
            {item.followUpOn ? <p className={s.meta}>{tx("followUp")}: {day(item.followUpOn)}</p> : null}
          </section>
        </aside>
      </div>
    </section>
  );
}

function eventText(event: CaseEvent, tx: (key: UiKey) => string): string {
  const detail = event.detail;
  const money = (value: unknown) => (typeof value === "bigint" ? formatRupees(value) : null);
  switch (event.kind) {
    case "opened":
      return [tx("evOpened"), money(detail.amount)].filter(Boolean).join(" · ");
    case "sent":
      return tx("evSent");
    case "outcome": {
      const status = typeof detail.status === "string" && detail.status in STATUS_KEY ? tx(STATUS_KEY[detail.status as CaseStatus]) : null;
      return [tx("evOutcome"), status, money(detail.agreed)].filter(Boolean).join(" · ");
    }
    case "assigned":
      return [tx("evAssigned"), typeof detail.assignee === "string" ? detail.assignee : null, typeof detail.followUpOn === "string" ? detail.followUpOn : null].filter(Boolean).join(" · ");
    case "note":
      return `${tx("evNote")}: ${typeof detail.text === "string" ? detail.text : ""}`;
    case "recovered":
      return [tx("evRecovered"), money(detail.amount)].filter(Boolean).join(" · ");
  }
}

"use client";

import { createContext, useContext } from "react";
import { CircleAlert, CircleCheck, CircleX, Contrast, HandCoins, Send, TriangleAlert, type LucideIcon } from "lucide-react";
import type { CaseStatus } from "@/lib/supplier/digest";
import { findingText, formatDayIn, t, type Lang, type UiKey } from "@/lib/supplier/i18n";
import { formatRupees } from "@/lib/supplier/format";
import type { Finding } from "@/lib/supplier/leak-check";
import type { CaseView, SupplierWorkspace } from "@/lib/supplier/workspace-types";
import { callSupplier } from "./api";
import type { Ctx } from "./store";
import s from "./protect.module.css";

export const LangContext = createContext<Lang>("en");

export function useT() {
  const lang = useContext(LangContext);
  return { lang, tx: (key: UiKey) => t(lang, key), day: (iso: string) => formatDayIn(lang, iso) };
}


export const STATUS_KEY: Record<CaseStatus, UiKey> = {
  open: "statusOpen",
  sent: "statusSent",
  accepted: "statusAccepted",
  partial: "statusPartial",
  rejected: "statusRejected",
};

const STAMP_ICON: Record<CaseStatus | "back", LucideIcon> = {
  open: HandCoins,
  sent: Send,
  accepted: CircleCheck,
  partial: Contrast,
  rejected: CircleX,
  back: CircleCheck,
};

/** The status of a case, inked like the rubber stamp on a challan. */
export function Stamp({ status, recovered = false, thump = false }: { status: CaseStatus; recovered?: boolean; thump?: boolean }) {
  const { tx } = useT();
  const kind = recovered ? "back" : status;
  const Icon = STAMP_ICON[kind];
  return (
    <span className={s.stamp} data-stamp={kind} data-thump={thump || undefined}>
      <Icon size={14} strokeWidth={2.4} aria-hidden />
      {recovered ? tx("stepBack") : tx(STATUS_KEY[status])}
    </span>
  );
}

export function Rupees({ paise, tone }: { paise: bigint; tone?: "red" | "yellow" | "green" }) {
  return <span className={s.rupees} data-tone={tone}>{formatRupees(paise)}</span>;
}

export function Clock({ finding }: { finding: Finding }) {
  const { tx } = useT();
  if (finding.daysLeft === null) return null;
  const text = finding.daysLeft < 0 ? tx("windowClosed") : finding.daysLeft === 0 ? tx("lastDay") : `${finding.daysLeft} ${tx("daysLeft")}`;
  return <span className={s.clock} data-urgent={finding.daysLeft <= 7 || undefined}>{text}</span>;
}

export function ToneBadge({ tone }: { tone: Finding["tone"] }) {
  const { tx } = useT();
  return (
    <span className={s.badge} data-tone={tone}>
      {tone === "red" ? <CircleAlert size={14} aria-hidden /> : <TriangleAlert size={14} aria-hidden />}
      {tone === "red" ? tx("missing") : tx("check")}
    </span>
  );
}

export function ProofList({ finding }: { finding: Finding }) {
  const { tx } = useT();
  if (!finding.sources.length) return null;
  return (
    <details className={s.proofBox}>
      <summary>{tx("proof")} · {finding.sources.length}</summary>
      <ul className={s.proof}>
        {finding.sources.map(source => (
          <li key={`${source.kind}:${source.file}:${source.line}`}>{source.file} <span>{tx("row")} {source.line}</span></li>
        ))}
      </ul>
    </details>
  );
}

export function FindingCard({ finding, item, canWrite, busy, onOpen, onView, emphasis = false }: {
  finding: Finding;
  item: CaseView | undefined;
  canWrite: boolean;
  busy: boolean;
  onOpen: (findingId: string) => void;
  onView: (caseId: string) => void;
  emphasis?: boolean;
}) {
  const { lang, tx } = useT();
  const text = findingText(finding, lang);
  return (
    <article className={s.finding} data-tone={finding.tone} data-emphasis={emphasis || undefined}>
      <div className={s.findingTop}>
        <ToneBadge tone={finding.tone} />
        <Clock finding={finding} />
      </div>
      <div className={s.findingHead}>
        <span className={s.amount}>{formatRupees(finding.amount)}</span>
        <h3>{text.title}</h3>
      </div>
      <p className={s.meta}>
        {[finding.buyer, `${tx("invoice")} ${finding.invoiceNo}`, finding.place].filter(Boolean).join(" · ")}
      </p>
      <p className={s.detail}>{text.detail}</p>
      <p className={s.todo}><b>{tx("whatToDo")}</b>{text.action}</p>
      <div className={s.cardFoot}>
        <ProofList finding={finding} />
        {item ? (
          <button type="button" className={s.quiet} onClick={() => onView(item.id)}>
            <Stamp status={item.status} recovered={item.recovered > BigInt(0)} /> {tx("viewCase")}
          </button>
        ) : canWrite ? (
          <button type="button" className={emphasis ? s.primary : s.openButton} disabled={busy} onClick={() => onOpen(finding.id)}>
            <HandCoins size={18} aria-hidden /> {emphasis ? tx("chaseThis") : tx("openCase")}
          </button>
        ) : null}
      </div>
    </article>
  );
}

export function formatWhen(lang: Lang, iso: string): string {
  const date = new Date(iso);
  const time = date.toLocaleTimeString(lang === "hi" ? "hi-IN" : "en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
  const day = new Date(date.getTime() + 330 * 60_000).toISOString().slice(0, 10);
  return `${formatDayIn(lang, day)}, ${time}`;
}

type OpenCaseResult = { case: CaseView; workspace: SupplierWorkspace };

/** Opens (or reopens) the case for a finding, then shows it with its stamp coming down. */
export function useCaseOpener(ctx: Ctx, onCase: (caseId: string) => void) {
  const { tx } = useT();
  return async (findingId: string) => {
    const result = await ctx.run(`open:${findingId}`, () =>
      callSupplier<OpenCaseResult>(ctx.workspaceId, "POST", "/api/supplier/cases", { findingId }), () => tx("caseOpened"));
    if (!result) return;
    onCase(result.case.id);
    ctx.go({ view: "cases", caseId: result.case.id });
  };
}

export const casesByFinding = (cases: readonly CaseView[]) => new Map(cases.map(item => [item.findingId, item]));

/** One line in a short list: what, how much, and the one action. */
export function FindingRow({ finding, item, ctx, onOpen }: { finding: Finding; item: CaseView | undefined; ctx: Ctx; onOpen: (findingId: string) => void }) {
  const { lang, tx } = useT();
  const text = findingText(finding, lang);
  return (
    <li className={s.row} data-tone={finding.tone}>
      <span className={s.rowMark} aria-hidden>{finding.tone === "red" ? <CircleAlert size={18} /> : <TriangleAlert size={18} />}</span>
      <span className={s.rowAmount}>{formatRupees(finding.amount)}</span>
      <span className={s.rowText}>
        <b>{text.title}</b>
        <span>{[finding.buyer, `${tx("invoice")} ${finding.invoiceNo}`].filter(Boolean).join(" · ")}</span>
      </span>
      <Clock finding={finding} />
      {item ? (
        <a className={s.rowAction} href={`#cases/${item.id}`}><Stamp status={item.status} recovered={item.recovered > BigInt(0)} /></a>
      ) : ctx.canWrite ? (
        <button type="button" className={s.rowAction} disabled={ctx.busy !== null} onClick={() => onOpen(finding.id)}>
          <HandCoins size={16} aria-hidden /> {tx("openCase")}
        </button>
      ) : null}
    </li>
  );
}

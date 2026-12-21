"use client";

import { ArrowRight, CalendarClock, FolderOpen, RefreshCw, Sparkles } from "lucide-react";
import { formatRupees } from "@/lib/supplier/format";
import type { SupplierWorkspace } from "@/lib/supplier/workspace-types";
import { callSupplier } from "./api";
import type { Ctx } from "./store";
import { casesByFinding, FindingCard, FindingRow, formatWhen, useCaseOpener, useT } from "./ui";
import s from "./protect.module.css";

export function WeekView({ ctx, onCase }: { ctx: Ctx; onCase: (caseId: string) => void }) {
  const { lang, tx, day } = useT();
  const { workspace } = ctx;
  const { digest } = workspace;
  const open = useCaseOpener(ctx, onCase);
  const byFinding = casesByFinding(workspace.cases);
  const hasFiles = workspace.sources.some(source => !source.removedAt);

  async function loadSamples() {
    await ctx.run("samples", async () => {
      const { saveSampleFiles } = await import("./importer");
      return saveSampleFiles(ctx.workspaceId, workspace.asOf);
    }, () => tx("sampleLoaded"));
  }

  if (!hasFiles) {
    return (
      <section className={s.view} aria-labelledby="protect-title">
        <div className={s.empty}>
          <p className={s.eyebrow}><Sparkles size={14} aria-hidden /> {tx("trialNotStarted")}</p>
          <h1 id="protect-title" tabIndex={-1} className={s.emptyTitle}>{tx("emptyTitle")}</h1>
          <p className={s.lead}>{tx("emptyBody")}</p>
          <div className={s.actions}>
            <a className={s.primary} href="#files"><FolderOpen size={20} aria-hidden /> {tx("addFiles")}</a>
            {ctx.canWrite ? (
              <button type="button" className={s.quiet} disabled={ctx.busy !== null} onClick={loadSamples}>
                {ctx.busy === "samples" ? tx("saving") : tx("sampleFiles")}
              </button>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  const unclaimed = workspace.report.findings.filter(finding => !byFinding.has(finding.id));
  const first = unclaimed.find(finding => finding.daysLeft === null || finding.daysLeft >= 0) ?? unclaimed[0];
  const lastCheck = workspace.checks[0];

  return (
    <section className={s.view} aria-labelledby="protect-title">
      <p className={s.eyebrow}><CalendarClock size={14} aria-hidden /> {tx("navHome")} · {day(digest.from)} – {day(digest.asOf)}</p>
      <h1 id="protect-title" tabIndex={-1} className={s.verdict}>
        {digest.missing > BigInt(0)
          ? <><span className={s.verdictAmount}>{formatRupees(digest.missing)}</span> {tx("isMissing")}</>
          : digest.unverified > BigInt(0) ? tx("cantTellYet") : tx("nothingMissing")}
      </h1>
      {digest.toCheck > BigInt(0) ? <p className={s.verdictSub}><b>{formatRupees(digest.toCheck)}</b> {tx("toCheckToo")}</p> : null}
      {digest.unverified > BigInt(0) ? <p className={s.verdictSub}><b>{formatRupees(digest.unverified)}</b> {tx("unverifiedToo")}</p> : null}

      <dl className={s.ledger}>
        <div><dt>{tx("weekExpected")}</dt><dd>{formatRupees(digest.expected)}</dd></div>
        <div><dt>{tx("weekReceived")}</dt><dd>{formatRupees(digest.received)}</dd></div>
        <div data-tone={digest.actions > 0 ? "red" : undefined}><dt>{tx("weekActions")}</dt><dd>{digest.actions}</dd></div>
        <div data-tone={digest.recovered > BigInt(0) ? "green" : undefined}><dt>{tx("weekRecovered")}</dt><dd>{formatRupees(digest.recovered)}</dd></div>
      </dl>

      <h2 className={s.sectionTitle}>{tx("doThisFirst")}</h2>
      {first ? (
        <FindingCard
          finding={first}
          item={undefined}
          canWrite={ctx.canWrite}
          busy={ctx.busy !== null}
          onOpen={open}
          onView={caseId => ctx.go({ view: "cases", caseId })}
          emphasis
        />
      ) : (
        <p className={s.calm}>{workspace.report.findings.length ? tx("allHaveCases") : tx("noFindings")}</p>
      )}

      <div className={s.split}>
        <section aria-labelledby="due-title">
          <h2 id="due-title" className={s.sectionTitle}>{tx("dueThisWeek")}</h2>
          {digest.dueSoon.length ? (
            <ul className={s.rows}>
              {digest.dueSoon.slice(0, 5).map(finding => (
                <FindingRow key={finding.id} finding={finding} item={byFinding.get(finding.id)} ctx={ctx} onOpen={open} />
              ))}
            </ul>
          ) : <p className={s.calm}>{tx("noneDue")}</p>}
        </section>
        <section aria-labelledby="new-title">
          <h2 id="new-title" className={s.sectionTitle}>{tx("newSinceLast")}</h2>
          {digest.newFindings.length ? (
            <ul className={s.rows}>
              {digest.newFindings.slice(0, 5).map(finding => (
                <FindingRow key={finding.id} finding={finding} item={byFinding.get(finding.id)} ctx={ctx} onOpen={open} />
              ))}
            </ul>
          ) : <p className={s.calm}>{tx("nothingNew")}</p>}
          {digest.newFindings.length > 5 ? <a className={s.more} href="#money">{tx("seeAll")} <ArrowRight size={16} aria-hidden /></a> : null}
        </section>
      </div>

      <footer className={s.checked}>
        <span>{lastCheck ? `${tx("lastChecked")}: ${formatWhen(lang, lastCheck.createdAt)}` : tx("notChecked")}</span>
        {ctx.canWrite ? (
          <button
            type="button"
            className={s.quiet}
            disabled={ctx.busy !== null}
            onClick={() => ctx.run("check", () => callSupplier<{ workspace: SupplierWorkspace }>(ctx.workspaceId, "POST", "/api/supplier/check"), () => tx("checkedNow"))}
          >
            <RefreshCw size={16} aria-hidden data-spin={ctx.busy === "check" || undefined} /> {ctx.busy === "check" ? tx("checking") : tx("checkAgain")}
          </button>
        ) : null}
      </footer>
    </section>
  );
}

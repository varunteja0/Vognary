"use client";

import { useState } from "react";
import { HandCoins } from "lucide-react";
import { formatRupees } from "@/lib/supplier/format";
import type { Finding } from "@/lib/supplier/leak-check";
import type { Ctx } from "./store";
import { casesByFinding, FindingCard, useCaseOpener, useT } from "./ui";
import s from "./protect.module.css";

type ToneFilter = "all" | Finding["tone"];

export function MoneyView({ ctx, onCase }: { ctx: Ctx; onCase: (caseId: string) => void }) {
  const { tx } = useT();
  const [tone, setTone] = useState<ToneFilter>("all");
  const [buyer, setBuyer] = useState("");
  const open = useCaseOpener(ctx, onCase);
  const { findings } = ctx.workspace.report;
  const byFinding = casesByFinding(ctx.workspace.cases);
  const buyers = [...new Set(findings.map(finding => finding.buyer).filter((name): name is string => Boolean(name)))].sort();
  const shown = findings.filter(finding => (tone === "all" || finding.tone === tone) && (!buyer || finding.buyer === buyer));
  const total = shown.reduce((sum, finding) => sum + finding.amount, BigInt(0));
  const toneOptions: { value: ToneFilter; label: string; count: number }[] = [
    { value: "all", label: tx("filterAll"), count: findings.length },
    { value: "red", label: tx("missing"), count: findings.filter(f => f.tone === "red").length },
    { value: "yellow", label: tx("check"), count: findings.filter(f => f.tone === "yellow").length },
  ];

  return (
    <section className={s.view} aria-labelledby="protect-title">
      <p className={s.eyebrow}><HandCoins size={14} aria-hidden /> {findings.length} {tx("findings")}</p>
      <h1 id="protect-title" tabIndex={-1} className={s.title}>{tx("navMoney")}</h1>

      {findings.length ? (
        <>
          <div className={s.filters}>
            <fieldset className={s.segmented}>
              <legend className="sr-only">{tx("navMoney")}</legend>
              {toneOptions.map(option => (
                <label key={option.value} data-tone={option.value}>
                  <input type="radio" name="tone" value={option.value} checked={tone === option.value} onChange={() => setTone(option.value)} />
                  {option.label} <span>{option.count}</span>
                </label>
              ))}
            </fieldset>
            {buyers.length > 1 ? (
              <label className={s.select}>
                <span className="sr-only">{tx("buyer")}</span>
                <select value={buyer} onChange={event => setBuyer(event.target.value)}>
                  <option value="">{tx("allBuyers")}</option>
                  {buyers.map(name => <option key={name} value={name}>{name}</option>)}
                </select>
              </label>
            ) : null}
            <span className={s.filterTotal}>{formatRupees(total)}</span>
          </div>
          <div className={s.findings}>
            {shown.map(finding => (
              <FindingCard
                key={finding.id}
                finding={finding}
                item={byFinding.get(finding.id)}
                canWrite={ctx.canWrite}
                busy={ctx.busy !== null}
                onOpen={open}
                onView={caseId => ctx.go({ view: "cases", caseId })}
              />
            ))}
          </div>
        </>
      ) : <p className={s.calm}>{tx("noFindings")}</p>}
    </section>
  );
}

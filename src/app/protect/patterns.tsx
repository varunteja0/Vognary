"use client";

import { ChartNoAxesColumn, Siren } from "lucide-react";
import type { UiKey } from "@/lib/supplier/i18n";
import { formatRupees } from "@/lib/supplier/leak-check";
import type { PatternGroup, PatternWarning, WinRate } from "@/lib/supplier/patterns";
import type { Ctx } from "./store";
import { useT } from "./ui";
import s from "./protect.module.css";

const WARNING_KEY: Record<PatternWarning["kind"], UiKey> = {
  "place-shortage": "warnPlace",
  "transporter-shortage": "warnTransporter",
  "buyer-unexplained": "warnBuyer",
};

export function PatternsView({ ctx }: { ctx: Ctx }) {
  const { tx, day } = useT();
  const { patterns, checks } = ctx.workspace;
  const groups: { key: UiKey; items: PatternGroup[] }[] = [
    { key: "byBuyer", items: patterns.buyers },
    { key: "byCause", items: patterns.causes },
    { key: "byPlace", items: patterns.places },
    { key: "byTransporter", items: patterns.transporters },
  ];
  const recent = [...checks].slice(0, 12).reverse();
  const peak = recent.reduce((max, check) => (check.red > max ? check.red : max), BigInt(0));

  return (
    <section className={s.view} aria-labelledby="protect-title">
      <p className={s.eyebrow}><ChartNoAxesColumn size={14} aria-hidden /> {tx("navPatterns")}</p>
      <h1 id="protect-title" tabIndex={-1} className={s.title}>{tx("patternsTitle")}</h1>

      <section className={s.warnings} aria-labelledby="warn-title">
        <h2 id="warn-title" className={s.sectionTitle}><Siren size={18} aria-hidden /> {tx("warnings")}</h2>
        {patterns.warnings.length ? (
          <ul>
            {patterns.warnings.map(warning => (
              <li key={warning.id}>
                <span>{tx(WARNING_KEY[warning.kind])} <b>{warning.label}</b></span>
                <span className={s.mono}>{warning.count} {tx("times")} · {formatRupees(warning.amount)}</span>
              </li>
            ))}
          </ul>
        ) : <p className={s.calm}>{tx("noWarnings")}</p>}
      </section>

      <div className={s.patternGrid}>
        {groups.map(group => <Bars key={group.key} title={tx(group.key)} items={group.items} />)}
      </div>

      <section aria-labelledby="proof-title">
        <h2 id="proof-title" className={s.sectionTitle}>{tx("photos")}</h2>
        <div className={s.proofRates}>
          <Rate label={tx("proofWins")} rate={patterns.proof.withProof} strong />
          <Rate label={tx("proofWinsWithout")} rate={patterns.proof.withoutProof} />
        </div>
      </section>

      <section aria-labelledby="checks-title">
        <h2 id="checks-title" className={s.sectionTitle}>{tx("checksOverTime")}</h2>
        {recent.length ? (
          <ol className={s.checks}>
            {recent.map(check => (
              <li key={check.id}>
                <span className={s.checkBar} aria-hidden>
                  <i style={{ height: `${peak > BigInt(0) ? Math.max(4, Number((check.red * BigInt(100)) / peak)) : 4}%` }} />
                </span>
                <span className={s.checkAmount}>{formatRupees(check.red)}</span>
                <time dateTime={check.asOf}>{day(check.asOf)}</time>
              </li>
            ))}
          </ol>
        ) : <p className={s.calm}>{tx("noChecks")}</p>}
      </section>
    </section>
  );
}

function Bars({ title, items }: { title: string; items: PatternGroup[] }) {
  const { tx } = useT();
  const top = items.slice(0, 6);
  const peak = top.reduce((max, item) => (item.amount > max ? item.amount : max), BigInt(0));
  return (
    <section className={s.bars} aria-label={title}>
      <h3>{title}</h3>
      {top.length ? (
        <ul>
          {top.map(item => (
            <li key={item.key}>
              <span className={s.barLabel}>{item.label}</span>
              <span className={s.barValue}>{formatRupees(item.amount)} · {item.count}</span>
              <span className={s.barTrack} aria-hidden>
                <i style={{ width: `${peak > BigInt(0) ? Math.max(2, Number((item.amount * BigInt(100)) / peak)) : 0}%` }} />
              </span>
            </li>
          ))}
        </ul>
      ) : <p className={s.calm}>{tx("noPatternData")}</p>}
    </section>
  );
}

function Rate({ label, rate, strong = false }: { label: string; rate: WinRate; strong?: boolean }) {
  const { tx } = useT();
  return (
    <div className={s.rate} data-strong={strong || undefined}>
      <span className={s.rateFigure}>{rate.closed ? `${Math.round((rate.won / rate.closed) * 100)}%` : "—"}</span>
      <span>{label}</span>
      <span className={s.meta}>{rate.won} {tx("won")} {tx("of")} {rate.closed}</span>
    </div>
  );
}

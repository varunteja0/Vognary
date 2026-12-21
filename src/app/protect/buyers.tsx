"use client";

import { useState } from "react";
import { Handshake, PencilLine, Plus, Trash2 } from "lucide-react";
import type { UiKey } from "@/lib/supplier/i18n";
import { buyerKey, formatRupees } from "@/lib/supplier/format";
import type { Allowance, AllowanceCategory } from "@/lib/supplier/leak-check";
import type { RuleView, SupplierWorkspace } from "@/lib/supplier/workspace-types";
import { callSupplier } from "./api";
import type { Ctx } from "./store";
import { useT } from "./ui";
import s from "./protect.module.css";

const CATEGORIES: { id: AllowanceCategory; key: UiKey }[] = [
  { id: "penalty", key: "catPenalty" },
  { id: "promotion", key: "catPromotion" },
  { id: "price", key: "catPrice" },
  { id: "damage", key: "catDamage" },
  { id: "return", key: "catReturn" },
  { id: "other", key: "catOther" },
];

type Choice = "any" | "none" | "percent";
type Draft = {
  buyerName: string;
  fixedName: boolean;
  paymentTermsDays: string;
  disputeWindowDays: string;
  allowances: Record<AllowanceCategory, { choice: Choice; percent: string }>;
};

function draftFrom(name: string, rule: RuleView | undefined): Draft {
  const allowances = {} as Draft["allowances"];
  for (const { id } of CATEGORIES) {
    const value = rule?.allowances[id];
    allowances[id] = value?.kind === "percent"
      ? { choice: "percent", percent: String(value.basisPoints / 100) }
      : { choice: value?.kind === "none" ? "none" : "any", percent: "" };
  }
  return {
    buyerName: name,
    fixedName: Boolean(name),
    paymentTermsDays: rule?.paymentTermsDays === null || rule?.paymentTermsDays === undefined ? "" : String(rule.paymentTermsDays),
    disputeWindowDays: rule?.disputeWindowDays === null || rule?.disputeWindowDays === undefined ? "" : String(rule.disputeWindowDays),
    allowances,
  };
}

const percentText = (allowance: Allowance) => allowance.kind === "percent" ? `${allowance.basisPoints / 100}%` : null;

export function BuyersView({ ctx }: { ctx: Ctx }) {
  const { tx } = useT();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rules = new Map(ctx.workspace.rules.map(rule => [rule.buyerKey, rule]));
  const seen = ctx.workspace.report.buyers;
  const names = new Map<string, string>();
  for (const buyer of seen) names.set(buyerKey(buyer.buyer), buyer.buyer);
  for (const rule of ctx.workspace.rules) if (!names.has(rule.buyerKey)) names.set(rule.buyerKey, rule.buyerName);

  async function save(next: Draft) {
    const days = (text: string, min: number) => {
      if (!text.trim()) return null;
      const value = Number(text);
      return Number.isInteger(value) && value >= min && value <= 365 ? value : undefined;
    };
    const paymentTermsDays = days(next.paymentTermsDays, 0);
    const disputeWindowDays = days(next.disputeWindowDays, 1);
    const allowances: Partial<Record<AllowanceCategory, Allowance>> = {};
    let bad = paymentTermsDays === undefined || disputeWindowDays === undefined || !buyerKey(next.buyerName);
    for (const { id } of CATEGORIES) {
      const entry = next.allowances[id];
      if (entry.choice === "none") allowances[id] = { kind: "none" };
      if (entry.choice === "percent") {
        const basisPoints = Math.round(Number(entry.percent) * 100);
        if (!entry.percent.trim() || !Number.isFinite(basisPoints) || basisPoints < 0 || basisPoints > 10_000) bad = true;
        else allowances[id] = { kind: "percent", basisPoints };
      }
    }
    if (bad) {
      setError(tx("termsInvalid"));
      return;
    }
    setError(null);
    const result = await ctx.run("rules", () => callSupplier<{ workspace: SupplierWorkspace }>(ctx.workspaceId, "POST", "/api/supplier/rules", {
      buyerName: next.buyerName.trim(),
      paymentTermsDays: paymentTermsDays ?? null,
      disputeWindowDays: disputeWindowDays ?? null,
      allowances,
    }), () => tx("termsSaved"));
    if (result) setDraft(null);
  }

  return (
    <section className={s.view} aria-labelledby="protect-title">
      <p className={s.eyebrow}><Handshake size={14} aria-hidden /> {names.size} {tx("buyersCount")}</p>
      <h1 id="protect-title" tabIndex={-1} className={s.title}>{tx("buyersTitle")}</h1>
      <p className={s.lead}>{tx("buyersBody")}</p>
      {!ctx.isAdmin ? <p className={s.meta}>{tx("buyersReadOnly")}</p> : null}
      {ctx.isAdmin && !draft ? (
        <button type="button" className={s.quiet} onClick={() => setDraft(draftFrom("", undefined))}><Plus size={18} aria-hidden /> {tx("addBuyer")}</button>
      ) : null}

      {draft ? <RuleForm draft={draft} error={error} busy={ctx.busy !== null} known={[...names.values()]} onChange={setDraft} onSave={() => void save(draft)} onCancel={() => { setDraft(null); setError(null); }} /> : null}

      {names.size === 0 ? <p className={s.calm}>{tx("noBuyerTerms")}</p> : (
        <ul className={s.buyers}>
          {[...names.entries()].map(([key, name]) => {
            const rule = rules.get(key);
            const summary = seen.find(buyer => buyerKey(buyer.buyer) === key);
            return (
              <li key={key} className={s.buyer}>
                <div className={s.buyerHead}>
                  <h2>{name}</h2>
                  {summary && summary.red > BigInt(0) ? <span className={s.badge} data-tone="red">{formatRupees(summary.red)}</span> : null}
                </div>
                <dl className={s.terms}>
                  <div><dt>{tx("paymentDays")}</dt><dd>{rule?.paymentTermsDays ?? `${tx("useDefault")} (${ctx.workspace.settings.paymentTermsDays})`}</dd></div>
                  <div><dt>{tx("disputeDays")}</dt><dd>{rule?.disputeWindowDays ?? `${tx("useDefault")}${ctx.workspace.settings.disputeWindowDays ? ` (${ctx.workspace.settings.disputeWindowDays})` : ""}`}</dd></div>
                </dl>
                <ul className={s.chips}>
                  {CATEGORIES.filter(category => rule?.allowances[category.id]).map(category => {
                    const allowance = rule!.allowances[category.id]!;
                    return (
                      <li key={category.id} data-kind={allowance.kind}>
                        {tx(category.key)}: {allowance.kind === "none" ? tx("allowanceNone") : percentText(allowance)}
                      </li>
                    );
                  })}
                  {!rule || !Object.keys(rule.allowances).length ? <li>{tx("allowance")}: {tx("allowanceAny")}</li> : null}
                </ul>
                {ctx.isAdmin ? (
                  <div className={s.actions}>
                    <button type="button" className={s.quiet} disabled={ctx.busy !== null} onClick={() => { setError(null); setDraft(draftFrom(name, rule)); }}>
                      <PencilLine size={16} aria-hidden /> {tx("edit")}
                    </button>
                    {rule ? (
                      <button
                        type="button"
                        className={s.iconButton}
                        disabled={ctx.busy !== null}
                        aria-label={`${tx("delete")}: ${name}`}
                        onClick={() => void ctx.run("rules", () =>
                          callSupplier<{ workspace: SupplierWorkspace }>(ctx.workspaceId, "DELETE", `/api/supplier/rules/${encodeURIComponent(key)}`), () => tx("termsDeleted"))}
                      >
                        <Trash2 size={18} aria-hidden />
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function RuleForm({ draft, error, busy, known, onChange, onSave, onCancel }: {
  draft: Draft;
  error: string | null;
  busy: boolean;
  known: string[];
  onChange: (draft: Draft) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const { tx } = useT();
  const setAllowance = (id: AllowanceCategory, patch: Partial<Draft["allowances"][AllowanceCategory]>) =>
    onChange({ ...draft, allowances: { ...draft.allowances, [id]: { ...draft.allowances[id], ...patch } } });
  return (
    <form className={s.ruleForm} onSubmit={event => { event.preventDefault(); onSave(); }} aria-label={tx("addBuyer")}>
      <label className={s.field}>
        <span>{tx("buyer")}</span>
        <input value={draft.buyerName} readOnly={draft.fixedName} maxLength={200} list="known-buyers" required onChange={event => onChange({ ...draft, buyerName: event.target.value })} />
        <datalist id="known-buyers">{known.map(name => <option key={name} value={name} />)}</datalist>
      </label>
      <div className={s.fieldPair}>
        <label className={s.field}>
          <span>{tx("paymentDays")}</span>
          <input inputMode="numeric" value={draft.paymentTermsDays} placeholder={tx("useDefault")} onChange={event => onChange({ ...draft, paymentTermsDays: event.target.value })} />
        </label>
        <label className={s.field}>
          <span>{tx("disputeDays")}</span>
          <input inputMode="numeric" value={draft.disputeWindowDays} placeholder={tx("useDefault")} onChange={event => onChange({ ...draft, disputeWindowDays: event.target.value })} />
        </label>
      </div>
      <fieldset className={s.allowances}>
        <legend>{tx("allowance")}</legend>
        {CATEGORIES.map(({ id, key }) => {
          const entry = draft.allowances[id];
          return (
            <div key={id} className={s.allowanceRow}>
              <label htmlFor={`allow-${id}`}>{tx(key)}</label>
              <select id={`allow-${id}`} value={entry.choice} onChange={event => setAllowance(id, { choice: event.target.value as Choice })}>
                <option value="any">{tx("allowanceAny")}</option>
                <option value="none">{tx("allowanceNone")}</option>
                <option value="percent">{tx("allowancePercent")}</option>
              </select>
              {entry.choice === "percent" ? (
                <input
                  aria-label={`${tx(key)} %`}
                  inputMode="decimal"
                  value={entry.percent}
                  onChange={event => setAllowance(id, { percent: event.target.value })}
                />
              ) : <span />}
            </div>
          );
        })}
      </fieldset>
      {error ? <p className={s.fieldError} role="alert">{error}</p> : null}
      <div className={s.actions}>
        <button type="submit" className={s.primary} disabled={busy}>{busy ? tx("saving") : tx("save")}</button>
        <button type="button" className={s.quiet} onClick={onCancel}>{tx("cancel")}</button>
      </div>
    </form>
  );
}

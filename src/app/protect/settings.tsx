"use client";

import { useState } from "react";
import { Lock, Settings, Trash2 } from "lucide-react";
import type { Lang } from "@/lib/supplier/i18n";
import type { SupplierWorkspace } from "@/lib/supplier/workspace-types";
import { callSupplier } from "./api";
import type { Ctx } from "./store";
import { useT } from "./ui";
import s from "./protect.module.css";

export function SettingsView({ ctx }: { ctx: Ctx }) {
  const { tx } = useT();
  const settings = ctx.workspace.settings;
  const [businessName, setBusinessName] = useState(settings.businessName);
  const [paymentTermsDays, setPaymentTermsDays] = useState(String(settings.paymentTermsDays));
  const [disputeWindowDays, setDisputeWindowDays] = useState(settings.disputeWindowDays === null ? "" : String(settings.disputeWindowDays));
  const [language, setLanguage] = useState<Lang>(settings.language);
  const [weeklyEmail, setWeeklyEmail] = useState(settings.weeklyEmail);
  const [invalid, setInvalid] = useState(false);
  const [confirm, setConfirm] = useState("");

  async function save() {
    const terms = Number(paymentTermsDays);
    const disputeWindow = disputeWindowDays.trim() ? Number(disputeWindowDays) : null;
    if (!Number.isInteger(terms) || terms < 0 || terms > 365 || (disputeWindow !== null && (!Number.isInteger(disputeWindow) || disputeWindow < 1 || disputeWindow > 365))) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    await ctx.run("settings", () => callSupplier<{ workspace: SupplierWorkspace }>(ctx.workspaceId, "PUT", "/api/supplier/settings", {
      businessName: businessName.trim(),
      paymentTermsDays: terms,
      disputeWindowDays: disputeWindow,
      language,
      weeklyEmail,
    }), () => tx("settingsSaved"));
  }

  async function deleteAll() {
    const result = await ctx.run("delete", async () => {
      await callSupplier(ctx.workspaceId, "DELETE", "/api/supplier/data", { confirm: "delete" });
      return { workspace: await callSupplier<SupplierWorkspace>(ctx.workspaceId, "GET", "/api/supplier/workspace") };
    }, () => tx("deleted"));
    if (result) {
      setConfirm("");
      ctx.go({ view: "week", caseId: null });
    }
  }

  return (
    <section className={s.view} aria-labelledby="protect-title">
      <p className={s.eyebrow}><Settings size={14} aria-hidden /> {tx("navSettings")}</p>
      <h1 id="protect-title" tabIndex={-1} className={s.title}>{tx("settingsTitle")}</h1>
      {!ctx.isAdmin ? <p className={s.meta}><Lock size={14} aria-hidden /> {tx("buyersReadOnly")}</p> : null}

      <form className={s.settings} onSubmit={event => { event.preventDefault(); void save(); }}>
        <fieldset disabled={!ctx.isAdmin} className={s.plainFieldset}>
          <label className={s.field}>
            <span>{tx("businessName")}</span>
            <input value={businessName} maxLength={120} onChange={event => setBusinessName(event.target.value)} />
          </label>
          <div className={s.fieldPair}>
            <label className={s.field}>
              <span>{tx("defaultTerms")}</span>
              <input inputMode="numeric" value={paymentTermsDays} aria-invalid={invalid || undefined} onChange={event => setPaymentTermsDays(event.target.value)} />
            </label>
            <label className={s.field}>
              <span>{tx("defaultWindow")}</span>
              <input inputMode="numeric" value={disputeWindowDays} placeholder={tx("noDeadline")} aria-invalid={invalid || undefined} onChange={event => setDisputeWindowDays(event.target.value)} />
            </label>
          </div>
          {invalid ? <p className={s.fieldError} role="alert">{tx("termsInvalid")}</p> : null}
          <label className={s.field}>
            <span>{tx("defaultLanguage")}</span>
            <select value={language} onChange={event => setLanguage(event.target.value as Lang)}>
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
            </select>
          </label>
          <label className={s.check}>
            <input type="checkbox" checked={weeklyEmail} onChange={event => setWeeklyEmail(event.target.checked)} />
            <span>{tx("weeklyEmail")}<small>{tx("weeklyEmailHint")}</small></span>
          </label>
          <div className={s.actions}>
            <button type="submit" className={s.primary} disabled={ctx.busy !== null}>{ctx.busy === "settings" ? tx("saving") : tx("save")}</button>
          </div>
        </fieldset>
      </form>

      <section className={s.danger} aria-labelledby="delete-title">
        <h2 id="delete-title" className={s.sectionTitle}><Trash2 size={18} aria-hidden /> {tx("deleteAll")}</h2>
        <p>{tx("deleteBody")}</p>
        {ctx.isOwner ? (
          <form onSubmit={event => { event.preventDefault(); if (confirm.trim().toLowerCase() === "delete") void deleteAll(); }}>
            <label className={s.field}>
              <span>{tx("typeDelete")}</span>
              <input value={confirm} autoComplete="off" onChange={event => setConfirm(event.target.value)} />
            </label>
            <button type="submit" className={s.dangerButton} disabled={ctx.busy !== null || confirm.trim().toLowerCase() !== "delete"}>
              <Trash2 size={18} aria-hidden /> {tx("deleteAll")}
            </button>
          </form>
        ) : <p className={s.meta}><Lock size={14} aria-hidden /> {tx("ownerOnly")}</p>}
      </section>
    </section>
  );
}

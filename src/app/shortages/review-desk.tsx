"use client";

import { useRef, useState } from "react";
import { ArrowRight, Check, ClipboardCheck, Download, Truck } from "lucide-react";
import type { Review } from "./review";
import s from "./supplier.module.css";

type Choice = "accept" | "refer";
type Props = { reviews: Review[]; steps: { key: string; label: string; review: Review }[]; preview: boolean };

export function ReviewDesk({ reviews, steps, preview }: Props) {
  const initialId = steps[0].review.id;
  const [selected, select] = useState(initialId);
  const [step, setStep] = useState(0);
  const [choices, setChoices] = useState<Record<string, Choice | undefined>>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const guided = selected === initialId;
  const item = guided ? steps[step].review : reviews.find(row => row.id === selected);
  if (!item) throw new Error("Select an available shipment example.");
  const choice = choices[selected];
  const rows = reviews.filter(row => row.stage === item.stage);
  const next = rows.find(row => !choices[row.id]) ?? reviews.find(row => !choices[row.id]);
  const packetKey = guided ? steps[step].key : selected;
  const caseName = (row: Review) => row.id === initialId ? "Follow one shipment" : row.duplicate ? "Repeated debit ID" : row.title;
  return (
    <section id="review" className={s.desk} aria-labelledby="review-title">
      <div className={s.wrap}>
        <div className={s.deskHead}>
          <div>
            <p className={s.label}>Interactive review desk</p>
            <h2 id="review-title">What does the evidence say?</h2>
          </div>
          <p className={s.note}>Independent synthetic cases. <br />Choices reset on reload. Nothing is filed.</p>
        </div>
        <div className={s.console}>
          <aside className={s.queue}>
            <div className={s.switcher}>
              {(["Dispatch", "Settlement"] as const).map(stage =>
                <button key={stage} aria-pressed={stage === item.stage} onClick={() => {
                  const first = reviews.find(row => row.stage === stage);
                  if (first) select(first.id);
                }}>
                  {stage === "Dispatch" ? <Truck size={16} /> : <ClipboardCheck size={16} />}{stage}
                </button>)}
            </div>
            <div className={s.list}>
              {rows.map(row =>
                <button key={row.id} aria-pressed={selected === row.id} onClick={() => select(row.id)}>
                  <small>{row.id}</small> {caseName(row)}
                  {choices[row.id] ? <Check size={15} aria-label="Reviewed" /> : null}
                </button>)}
            </div>
            <select className={s.mobileList} aria-label="Synthetic case" value={selected} onChange={e => select(e.target.value)}>
              {rows.map(row => <option value={row.id} key={row.id}>{row.id} · {caseName(row)}{choices[row.id] ? " ✓" : ""}</option>)}
            </select>
            <p className={s.note} role="status">{Object.values(choices).filter(Boolean).length} of {reviews.length} reviewed</p>
          </aside>
          <article className={s.record}>
            {guided && <fieldset className={s.steps}>
              <legend>See how new evidence changes this case</legend>
              <div className={s.switcher}>
                {steps.map(({ label, key }, i) => <button key={key} aria-pressed={step === i} onClick={() => {
                  if (step !== i) {
                    setStep(i);
                    setChoices({ ...choices, [selected]: undefined });
                  }
                }}>{label}</button>)}
              </div>
            </fieldset>}
            <div aria-live="polite">
              <p className={s.label}>Synthetic / {item.id} · {item.stage}</p>
              <h3 ref={heading} tabIndex={-1}>{item.title}</h3>
              <p>{item.reason}</p>
            </div>
            <dl>
              {item.rows.map(([label, reference, value]) =>
                <div key={label}>
                  <dt>{label} <small>{reference}</small></dt>
                  <dd>{value}</dd>
                </div>)}
            </dl>
            <details key={selected}><summary>Carton manifest</summary><p>{item.manifest}</p></details>
            {item.duplicate && <p className={s.note}>Two reports contain the same debit ID. Counted once.</p>}
            {item.stage === "Settlement" && <div className={s.total}>
              <div className={s.between}><strong>Open deduction</strong><b>{item.open}</b></div>
              <p>{item.debit} less {item.reversed} reversed. Not a confirmed debt.</p>
            </div>}
            <div className={s.decision}>
              <p className={s.label}>Suggested next step</p>
              <strong>{item.action}</strong>
              <div className={s.actions}>
                <button aria-pressed={choice === "accept"} onClick={() => setChoices({ ...choices, [selected]: "accept" })}>Use this step</button>
                <button aria-pressed={choice === "refer"} onClick={() => setChoices({ ...choices, [selected]: "refer" })}>Second review</button>
              </div>
              {choice && <div className={s.actions}>
                <a download href={`/api/shortages/packet?case=${packetKey}&choice=${choice}`}><Download size={16} /> Download review</a>
                {next ? <button onClick={() => {
                  select(next.id);
                  heading.current?.focus({ preventScroll: true });
                  heading.current?.scrollIntoView({ block: "start" });
                }}>Next case <ArrowRight size={16} /></button>
                  : preview ? <a href="#pilot">Discuss a pilot <ArrowRight size={16} /></a>
                    : <a href="/leak-check">Explore sample invoices <ArrowRight size={16} /></a>}
              </div>}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

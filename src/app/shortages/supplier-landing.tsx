import { ArrowDownRight, ArrowUpRight, ScanLine } from "lucide-react";
import { evidenceSteps, examples } from "@/lib/supplier/examples";
import { VognaryMark } from "../brand";
import { buildReview } from "./review";
import { ReviewDesk } from "./review-desk";
import s from "./supplier.module.css";

function ShipmentMap({ units, reported }: { units: number; reported: number }) {
  return (
    <svg className={s.map} viewBox="0 0 500 318" role="img" aria-label={`${units} billed units. ${units - reported} outlined units differ from the buyer report.`}>
      <defs>
        <g id="unit" stroke="var(--field)" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M-20 11 0 22 0 40 -20 29Z" fill="var(--frozen-line)" />
          <path d="M20 11 0 22 0 40 20 29Z" fill="var(--field-line-strong)" />
          <path d="M0 0 20 11 0 22 -20 11Z" fill="var(--field-soft)" />
          <path d="M-10 5.5 10 16.5V22" fill="none" stroke="var(--line-strong)" strokeWidth="3" />
        </g>
        <g id="gap" stroke="var(--citron)" strokeWidth="1.6" strokeDasharray="4 2" fill="none">
          <path d="M0 0 20 11 0 22 -20 11Z M-20 11V29L0 40 20 29V11M0 22V40" />
        </g>
      </defs>
      {Array.from({ length: units }, (_, i) => {
        const x = i % 10;
        const y = Math.floor(i / 10);
        return <use key={i} href={i < reported ? "#unit" : "#gap"} x={250 + (x - y) * 22} y={25 + (x + y) * 12} />;
      })}
      <path d="M234 259 289 290H350" stroke="var(--citron)" fill="none" />
      <circle cx="234" cy="259" r="3" fill="var(--citron)" />
      <text x="358" y="295" fill="var(--citron)" fontSize="15" fontFamily="var(--font-mono-data)">Δ {units - reported} units</text>
    </svg>
  );
}

export function SupplierLanding({ inquiry }: { inquiry?: React.ReactNode }) {
  const sample = evidenceSteps[0].shipment;
  if (sample.reportedUnits === null) throw new Error("Missing supplier receipt example.");
  const steps = evidenceSteps.map(({ key, label, shipment }) => ({ key, label, review: buildReview(shipment) }));
  return (
    <main className={s.site} id="top">
      <header className={`${s.wrap} ${s.nav}`}>
        <a className={s.logo} href="#top"><VognaryMark size={34} mono />Vognary</a>
        <a className={s.navLink} href="#review">Review desk</a>
        {inquiry ? <a className={s.navLink} href="/leak-check">Leak check</a> : null}
        {inquiry ? <a className={s.primary} href="#pilot">Discuss a pilot <ArrowUpRight size={17} /></a>
          : <a className={s.primary} href="/leak-check">Sample ledger <ArrowUpRight size={17} aria-hidden /></a>}
      </header>
      <section className={`${s.wrap} ${s.hero}`}>
        <div>
          <p className={s.label}><ScanLine size={18} aria-hidden /> Revenue Protection for suppliers</p>
          <h1>You billed<br />{sample.invoiceUnits} units.<br /><em>They counted {sample.reportedUnits}.</em></h1>
          <p className={s.lead}>Should you dispute the deduction? Follow one sample shipment from the packing list to the buyer’s receipt. See what’s still open after a partial reversal.</p>
          <a className={s.primary} href="#review">Review the deduction <ArrowDownRight size={19} /></a>
          <p className={s.note}>Sample records only · No uploads, sign-in or payment</p>
        </div>
        <figure className={s.board}>
          <figcaption className={s.between}><span>Shipment comparison</span><span>Example / {sample.id}</span></figcaption>
          <ShipmentMap units={sample.invoiceUnits} reported={sample.reportedUnits} />
          <div className={s.slip}>
            <div className={s.between}><span>Open deduction</span><b>{steps[0].review.open}</b></div>
            <p>Not a confirmed debt. Item-level receipt missing.</p>
          </div>
        </figure>
      </section>
      <ReviewDesk reviews={examples.map(buildReview)} steps={steps} preview={Boolean(inquiry)} />
      {inquiry ? <section className={`${s.wrap} ${s.pilot}`} id="pilot" aria-labelledby="pilot-heading">
        <div>
          <p className={s.label}>Private pilot · India</p>
          <h2 id="pilot-heading">Bring a shortage.<br />Leave with a decision.</h2>
          <p className={s.lead}>For finance teams supplying goods through Amazon Vendor Central. Start with a walkthrough of your process, not a transfer of your files.</p>
          <ul>
            <li>Map the handoff from your warehouse to the buyer.</li>
            <li>Review a deduction against its evidence and reversals.</li>
            <li>Compare the result with what your team already resolved.</li>
          </ul>
        </div>
        {inquiry}
      </section> : <section className={`${s.wrap} ${s.pilot}`} aria-labelledby="ledger-title">
        <div>
          <p className={s.label}>From one shipment to a payment run</p>
          <h2 id="ledger-title">Which invoices need a call?</h2>
          <p className={s.lead}>Compare sample invoices with payments and debit notes. Open the source rows behind a finding before deciding what to chase.</p>
          <a className={s.primary} href="/leak-check">Explore sample invoices <ArrowUpRight size={17} aria-hidden /></a>
        </div>
        <div>
          <p className={s.label}>About this preview</p>
          <p className={s.lead}>These are fictional examples, not customer recoveries. Nothing is filed with a buyer. Real files and supplier enrollment are closed.</p>
          <p className={s.note}>For a walkthrough, contact support without sending invoices, account numbers or payment records.</p>
        </div>
      </section>}
      <footer className={`${s.wrap} ${s.between}`}>
        <a className={s.logo} href="#top"><VognaryMark mono />Vognary</a>
        {!inquiry && <a href="/control">Commitment Control</a>}
        <a href="/security">Security</a>
        <a href="/privacy">Privacy</a>
        <a href="mailto:support@vognary.com">Contact</a>
      </footer>
    </main>
  );
}

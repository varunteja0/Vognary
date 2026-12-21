import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowDownRight, ArrowUpRight, ScanLine } from "lucide-react";
import { evidenceSteps, examples } from "@/lib/supplier/examples";
import { VognaryMark } from "../brand";
import { buildReview, inr } from "./review";
import { ReviewDesk } from "./review-desk";
import { PilotInquiry } from "./pilot-inquiry";
import s from "./supplier.module.css";

const title = "Vognary — Supplier shortage verification";
const description = "Trace a wholesale shortage from packing list to payment. Review the evidence before disputing a deduction.";
export const metadata: Metadata = {
  title: { absolute: title }, description,
  keywords: ["Supplier shortages", "Wholesale deductions", "Shipment verification"],
  robots: { index: false, follow: false },
  alternates: { canonical: "/shortages" },
  openGraph: { title, description, url: "/shortages" },
  twitter: { title, description },
};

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

export default async function SupplierPage() {
  await connection();
  if (process.env.VOGNARY_SUPPLIER_PREVIEW !== "1") notFound();
  const sample = evidenceSteps[0].shipment;
  if (sample.reportedUnits === null) throw new Error("Missing supplier receipt example.");
  const steps = evidenceSteps.map(({ key, label, shipment }) => ({ key, label, review: buildReview(shipment) }));
  const price = inr("1499900");
  return (
    <main className={s.site} id="top">
      <header className={`${s.wrap} ${s.nav}`}>
        <a className={s.logo} href="#top"><VognaryMark size={34} mono />Vognary</a>
        <a className={s.navLink} href="#review">Review desk</a>
        <a className={s.navLink} href="/leak-check">Leak check</a>
        <a className={s.primary} href="#pilot">Discuss a pilot <ArrowUpRight size={17} /></a>
      </header>
      <section className={`${s.wrap} ${s.hero}`}>
        <div>
          <p className={s.label}><ScanLine size={18} /> Supplier shortage verification</p>
          <h1>You billed<br />{sample.invoiceUnits} units.<br /><em>They counted {sample.reportedUnits}.</em></h1>
          <p className={s.lead}>Before you dispute a short payment, see what left the warehouse, what the buyer recorded and what’s already been reversed.</p>
          <a className={s.primary} href="#review">Review the deduction <ArrowDownRight size={19} /></a>
          <p className={s.note}>Synthetic walkthrough · No uploads or sign-in</p>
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
      <ReviewDesk reviews={examples.map(buildReview)} steps={steps} />
      <section className={`${s.wrap} ${s.pilot}`} id="pilot" aria-labelledby="pilot-heading">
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
        <PilotInquiry price={price} contactEnabled={process.env.VOGNARY_SUPPLIER_CONTACT === "1"} />
      </section>
      <footer className={`${s.wrap} ${s.between}`}>
        <a className={s.logo} href="#top"><VognaryMark mono />Vognary</a>
        <a href="/privacy">Privacy</a>
        <a href="mailto:support@vognary.com">Contact</a>
      </footer>
    </main>
  );
}

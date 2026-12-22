import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { supplierPreviewEnabled } from "@/lib/supplier/gate";
import { runLeakCheck } from "@/lib/supplier/leak-check";
import { importRecords, suggestMapping } from "@/lib/supplier/leak-import";
import { buildSampleFiles, sampleSettings } from "@/lib/supplier/leak-samples";
import { parseSheet } from "@/lib/supplier/sheet";
import { indiaToday } from "@/lib/supplier/workspace-types";
import { VognaryMark } from "../brand";
import { LeakCheckApp } from "./leak-check-app";
import { Results } from "./results";
import s from "./leak.module.css";

const title = "Vognary — Leak Check";
const description = "Explore sample invoices, debit notes and payments. Trace each finding to the rows behind it.";
export const metadata: Metadata = {
  title: { absolute: title }, description,
  robots: { index: false, follow: false },
  alternates: { canonical: "/leak-check" },
  openGraph: { title, description, url: "/leak-check" },
  twitter: { title, description },
};

function SampleLedger() {
  const asOf = indiaToday();
  const files = buildSampleFiles(asOf).map(file => ({ ...file, sheet: parseSheet(file.text) }));
  const imported = files.map(({ kind, sheet, name }) => importRecords(kind, sheet, suggestMapping(kind, sheet.headers), name));
  const report = runLeakCheck(imported.flatMap(file => file.records), { asOf, ...sampleSettings });
  return <Results
    report={report}
    sheets={Object.fromEntries(files.map(file => [file.name, file.sheet]))}
    skipped={imported.flatMap((file, index) => file.rejected.map(row => ({ ...row, file: files[index].name })))}
    terms={sampleSettings.paymentTermsDays}
    disputeDays={sampleSettings.disputeWindowDays}
    isSample
  />;
}

export default async function LeakCheckPage() {
  await connection();
  const preview = supplierPreviewEnabled();
  return (
    <main className={s.site}>
      <header className={`${s.wrap} ${s.nav}`}>
        <a className={s.logo} href="/leak-check"><VognaryMark size={30} mono />Vognary <span>Leak Check</span></a>
        <Link className={s.navLink} href="/#review">Shortage review</Link>
      </header>
      {preview ? <LeakCheckApp /> : <SampleLedger />}
      <footer className={`${s.wrap} ${s.foot}`}>
        <p>Preview. Findings are not legal or accounting advice.</p>
      </footer>
    </main>
  );
}

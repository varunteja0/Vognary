import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { VognaryMark } from "../brand";
import { LeakCheckApp } from "./leak-check-app";
import s from "./leak.module.css";

const title = "Vognary — Leak Check";
const description = "Match every invoice to what the buyer received, cut and paid. Your files stay in your browser.";
export const metadata: Metadata = {
  title: { absolute: title }, description,
  robots: { index: false, follow: false },
  alternates: { canonical: "/leak-check" },
  openGraph: { title, description, url: "/leak-check" },
  twitter: { title, description },
};

export default async function LeakCheckPage() {
  await connection();
  if (process.env.VOGNARY_SUPPLIER_PREVIEW !== "1") notFound();
  return (
    <main className={s.site}>
      <header className={`${s.wrap} ${s.nav}`}>
        <a className={s.logo} href="/leak-check"><VognaryMark size={30} mono />Vognary <span>Leak Check</span></a>
        <a className={s.navLink} href="/shortages">Shortage review</a>
      </header>
      <LeakCheckApp />
      <footer className={`${s.wrap} ${s.foot}`}>
        <p>Preview. Findings come only from the files you add and are not legal or accounting advice.</p>
      </footer>
    </main>
  );
}

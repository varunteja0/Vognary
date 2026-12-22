import type { Metadata } from "next";
import { connection } from "next/server";
import { supplierPreviewEnabled } from "@/lib/supplier/gate";
import { PilotInquiry } from "./pilot-inquiry";
import { inr } from "./review";
import { SupplierLanding } from "./supplier-landing";

const title = "Vognary — Supplier shortage verification";
const description = "Trace a sample wholesale shortage from packing list to payment. Review the evidence before disputing a deduction.";
export const metadata: Metadata = {
  title: { absolute: title }, description,
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/" },
  twitter: { title, description },
};

export default async function SupplierPage() {
  await connection();
  return <SupplierLanding inquiry={supplierPreviewEnabled()
    ? <PilotInquiry price={inr("1499900")} contactEnabled={process.env.VOGNARY_SUPPLIER_CONTACT === "1"} />
    : null} />;
}

import type { Metadata } from "next";
import { loadSupplierSettings } from "@/lib/server/supplier-store";
import { requireProtectAccess } from "../access";
import { CaptureApp } from "./capture-app";

export const metadata: Metadata = {
  title: { absolute: "Vognary — Dispatch proof" },
  description: "Record a dispatch with photos while the truck is still at your door.",
  robots: { index: false, follow: false },
};

export default async function CapturePage() {
  const { workspaceId, role } = await requireProtectAccess("/protect/capture");
  const settings = await loadSupplierSettings(workspaceId);
  return <CaptureApp workspaceId={workspaceId} businessName={settings.businessName} defaultLang={settings.language} canWrite={role !== "viewer"} />;
}

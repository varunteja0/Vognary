import type { Metadata } from "next";
import { loadSupplierWorkspace } from "@/lib/server/supplier-store";
import { encodeWire } from "@/lib/supplier/wire";
import { requireProtectAccess } from "./access";
import { ProtectApp } from "./protect-app";

export const metadata: Metadata = {
  title: { absolute: "Vognary — Protect" },
  description: "Find money buyers did not pay, chase it with proof, and stop it happening again.",
  robots: { index: false, follow: false },
};

export default async function ProtectPage() {
  const { workspaceId, role } = await requireProtectAccess("/protect");
  const workspace = await loadSupplierWorkspace(workspaceId, role);
  return <ProtectApp initial={encodeWire(workspace)} workspaceId={workspaceId} />;
}

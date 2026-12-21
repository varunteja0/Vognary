import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { isDatabaseConfigured } from "@/lib/server/database";
import { readCurrentSession } from "@/lib/server/session";
import { getWorkspaceMembership } from "@/lib/server/workspace-store";
import { supplierAccess } from "@/lib/supplier/gate";

/** Same gate as the supplier API: preview flag, signed in, database ready, workspace allowed, member. Anything else is a 404. */
export async function requireProtectAccess(path: "/protect" | "/protect/capture") {
  await connection();
  if (process.env.VOGNARY_SUPPLIER_PREVIEW !== "1") notFound();
  const session = await readCurrentSession(new Request(`https://vognary.local${path}`, {
    headers: { cookie: (await headers()).get("cookie") ?? "" },
  }));
  if (!session) redirect(`/login?next=${encodeURIComponent(path)}`);
  const workspaceId = session.workspaceId;
  if (!workspaceId || !isDatabaseConfigured() || !supplierAccess(workspaceId).allowed) notFound();
  const membership = await getWorkspaceMembership(session.userId, workspaceId);
  if (!membership) notFound();
  return { workspaceId, role: membership.role };
}

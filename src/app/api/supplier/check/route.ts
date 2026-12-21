import { checkSupplierWorkspace, loadSupplierWorkspace } from "@/lib/server/supplier-store";
import { runSupplierRoute, wireResponse } from "@/lib/server/supplier-route";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  return runSupplierRoute(request, { namespace: "supplier-check", limit: 60, windowMs: 60 * 60_000, role: "member" }, async ({ workspaceId, userId, role }) => {
    await checkSupplierWorkspace(workspaceId, userId, "manual");
    return wireResponse({ workspace: await loadSupplierWorkspace(workspaceId, role) });
  });
}

import { loadSupplierWorkspace } from "@/lib/server/supplier-store";
import { runSupplierRoute, wireResponse } from "@/lib/server/supplier-route";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  return runSupplierRoute(request, { namespace: "supplier-workspace", limit: 600, windowMs: 60 * 60_000, role: "viewer" }, async ({ workspaceId, role }) =>
    wireResponse(await loadSupplierWorkspace(workspaceId, role)));
}

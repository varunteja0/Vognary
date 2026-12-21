import { loadSupplierWorkspace, removeSupplierSource } from "@/lib/server/supplier-store";
import { requireUuid, runSupplierRoute, wireResponse } from "@/lib/server/supplier-route";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function DELETE(request: Request, context: { params: Promise<{ sourceId: string }> }) {
  return runSupplierRoute(request, { namespace: "supplier-sources", limit: 30, windowMs: 60 * 60_000, role: "member" }, async ({ workspaceId, userId, role }) => {
    const { sourceId } = await context.params;
    await removeSupplierSource(workspaceId, userId, requireUuid(sourceId, "That file"));
    return wireResponse({ workspace: await loadSupplierWorkspace(workspaceId, role) });
  });
}

import { deleteSupplierRule, loadSupplierWorkspace, SupplierError } from "@/lib/server/supplier-store";
import { runSupplierRoute, wireResponse } from "@/lib/server/supplier-route";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function DELETE(request: Request, context: { params: Promise<{ buyerKey: string }> }) {
  return runSupplierRoute(request, { namespace: "supplier-rules", limit: 120, windowMs: 60 * 60_000, role: "admin" }, async ({ workspaceId, userId, role }) => {
    const { buyerKey } = await context.params;
    if (!/^[a-z0-9]{1,120}$/.test(buyerKey)) throw new SupplierError("not-found", "There are no saved terms for that buyer.");
    await deleteSupplierRule(workspaceId, userId, buyerKey);
    return wireResponse({ workspace: await loadSupplierWorkspace(workspaceId, role) });
  });
}

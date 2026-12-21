import { loadSupplierWorkspace, parseCaseAction, updateSupplierCase } from "@/lib/server/supplier-store";
import { readWireBody, requireUuid, runSupplierRoute, wireResponse } from "@/lib/server/supplier-route";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(request: Request, context: { params: Promise<{ caseId: string }> }) {
  return runSupplierRoute(request, { namespace: "supplier-cases", limit: 120, windowMs: 60 * 60_000, role: "member" }, async ({ workspaceId, userId, role }) => {
    const { caseId } = await context.params;
    const id = requireUuid(caseId, "That case");
    const { version, action } = parseCaseAction(await readWireBody(request, 4_096));
    const item = await updateSupplierCase(workspaceId, userId, id, version, action);
    return wireResponse({ case: item, workspace: await loadSupplierWorkspace(workspaceId, role) });
  });
}

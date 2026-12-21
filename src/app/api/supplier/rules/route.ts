import { loadSupplierWorkspace, parseRuleInput, saveSupplierRule } from "@/lib/server/supplier-store";
import { readWireBody, runSupplierRoute, wireResponse } from "@/lib/server/supplier-route";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  return runSupplierRoute(request, { namespace: "supplier-rules", limit: 120, windowMs: 60 * 60_000, role: "admin" }, async ({ workspaceId, userId, role }) => {
    const result = await saveSupplierRule(workspaceId, userId, parseRuleInput(await readWireBody(request, 16_384)));
    return wireResponse({ result, workspace: await loadSupplierWorkspace(workspaceId, role) });
  });
}

import { loadSupplierWorkspace, openSupplierCase, SupplierError } from "@/lib/server/supplier-store";
import { readWireBody, runSupplierRoute, wireResponse } from "@/lib/server/supplier-route";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  return runSupplierRoute(request, { namespace: "supplier-cases", limit: 120, windowMs: 60 * 60_000, role: "member" }, async ({ workspaceId, userId, role }) => {
    const body = await readWireBody(request, 2_048);
    const findingId = typeof body === "object" && body !== null ? (body as { findingId?: unknown }).findingId : undefined;
    if (typeof findingId !== "string") throw new SupplierError("invalid", "Choose a finding to chase.");
    const { created, item } = await openSupplierCase(workspaceId, userId, findingId);
    return wireResponse({ case: item, workspace: await loadSupplierWorkspace(workspaceId, role) }, created ? 201 : 200);
  });
}

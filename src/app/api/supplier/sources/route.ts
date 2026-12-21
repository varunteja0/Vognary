import { loadSupplierWorkspace, saveSupplierSource, SupplierError } from "@/lib/server/supplier-store";
import { readWireBody, runSupplierRoute, wireResponse } from "@/lib/server/supplier-route";
import { UPLOAD_LIMITS, validateUpload } from "@/lib/supplier/upload";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  return runSupplierRoute(request, { namespace: "supplier-sources", limit: 30, windowMs: 60 * 60_000, role: "member" }, async ({ workspaceId, userId, role }) => {
    const checked = validateUpload(await readWireBody(request, UPLOAD_LIMITS.bytes));
    if (!checked.ok) throw new SupplierError("invalid", checked.error);
    const result = await saveSupplierSource(workspaceId, userId, checked.upload);
    return wireResponse({ result, workspace: await loadSupplierWorkspace(workspaceId, role) }, result.status === "saved" ? 201 : 200);
  });
}

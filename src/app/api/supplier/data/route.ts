import { deleteSupplierData, SupplierError } from "@/lib/server/supplier-store";
import { readWireBody, runSupplierRoute, wireResponse } from "@/lib/server/supplier-route";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function DELETE(request: Request) {
  return runSupplierRoute(request, { namespace: "supplier-data-delete", limit: 5, windowMs: 60 * 60_000, role: "owner" }, async ({ workspaceId }) => {
    const body = await readWireBody(request, 256);
    if (typeof body !== "object" || body === null || (body as { confirm?: unknown }).confirm !== "delete") {
      throw new SupplierError("invalid", "Confirm that every supplier file, case and photo should be deleted.");
    }
    await deleteSupplierData(workspaceId);
    return wireResponse({ status: "deleted" });
  });
}

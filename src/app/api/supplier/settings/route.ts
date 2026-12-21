import { loadSupplierWorkspace, parseSettingsInput, saveSupplierSettings } from "@/lib/server/supplier-store";
import { readWireBody, runSupplierRoute, wireResponse } from "@/lib/server/supplier-route";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PUT(request: Request) {
  return runSupplierRoute(request, { namespace: "supplier-settings", limit: 60, windowMs: 60 * 60_000, role: "admin" }, async ({ workspaceId, userId, role }) => {
    await saveSupplierSettings(workspaceId, userId, parseSettingsInput(await readWireBody(request, 4_096)));
    return wireResponse({ workspace: await loadSupplierWorkspace(workspaceId, role) });
  });
}

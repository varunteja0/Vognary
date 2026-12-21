import { parseDispatchForm, saveSupplierDispatch } from "@/lib/server/supplier-store";
import { readFormBody, runSupplierRoute, wireResponse } from "@/lib/server/supplier-route";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_FORM_BYTES = 2 * 1024 * 1024;

export async function POST(request: Request) {
  return runSupplierRoute(request, { namespace: "supplier-dispatches", limit: 200, windowMs: 60 * 60_000, role: "member" }, async ({ workspaceId, userId }) => {
    const { input, photos } = await parseDispatchForm(await readFormBody(request, MAX_FORM_BYTES));
    const result = await saveSupplierDispatch(workspaceId, userId, input, photos);
    return wireResponse(result, result.status === "saved" ? 201 : 200);
  });
}

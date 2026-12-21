import { readSupplierPhoto, SupplierError } from "@/lib/server/supplier-store";
import { requireUuid, runSupplierRoute } from "@/lib/server/supplier-route";
import { PHOTO_ROLES, type PhotoRole } from "@/lib/supplier/workspace-types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ dispatchId: string; role: string }> }) {
  return runSupplierRoute(request, { namespace: "supplier-photos", limit: 600, windowMs: 60 * 60_000, role: "viewer" }, async ({ workspaceId }) => {
    const { dispatchId, role } = await context.params;
    if (!PHOTO_ROLES.includes(role as PhotoRole)) throw new SupplierError("not-found", "That photo is not in your workspace.");
    const photo = await readSupplierPhoto(workspaceId, requireUuid(dispatchId, "That dispatch"), role as PhotoRole);
    return new Response(new Uint8Array(photo.bytes), {
      headers: {
        "content-type": photo.content_type,
        "cache-control": "private, max-age=3600, immutable",
        etag: `"${photo.sha256}"`,
        "x-content-type-options": "nosniff",
        "content-security-policy": "default-src 'none'",
      },
    });
  });
}

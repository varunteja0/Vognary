import { buildSupplierPacket } from "@/lib/server/supplier-store";
import { requireUuid, runSupplierRoute } from "@/lib/server/supplier-route";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ caseId: string }> }) {
  return runSupplierRoute(request, { namespace: "supplier-packet", limit: 120, windowMs: 60 * 60_000, role: "viewer" }, async ({ workspaceId }) => {
    const { caseId } = await context.params;
    const packet = await buildSupplierPacket(workspaceId, requireUuid(caseId, "That case"));
    const download = new URL(request.url).searchParams.get("download") === "1";
    return new Response(packet.html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "private, no-store",
        "content-security-policy": "default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'",
        "x-content-type-options": "nosniff",
        "content-disposition": `${download ? "attachment" : "inline"}; filename="${packet.fileName}"`,
      },
    });
  });
}

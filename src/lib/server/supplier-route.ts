import { rateLimit, rateLimitExceeded } from "@/lib/rate-limit";
import { isDatabaseConfigured } from "@/lib/server/database";
import { reportServerError } from "@/lib/server/monitoring";
import {
  readLimitedBytes,
  readLimitedText,
  RequestBodyTooLargeError,
  UnsupportedContentTypeError,
  assertContentType,
} from "@/lib/server/request-body";
import { rejectCrossSiteMutation } from "@/lib/server/request-security";
import { readCurrentSession } from "@/lib/server/session";
import { SupplierError } from "@/lib/server/supplier-store";
import { getWorkspaceMembership } from "@/lib/server/workspace-store";
import { supplierAccess, supplierPreviewEnabled } from "@/lib/supplier/gate";
import { decodeWire, encodeWire } from "@/lib/supplier/wire";
import type { SupplierWorkspace } from "@/lib/supplier/workspace-types";

export type SupplierRole = SupplierWorkspace["role"];
const RANK: Record<SupplierRole, number> = { viewer: 1, member: 2, admin: 3, owner: 4 };
const NO_STORE = { "cache-control": "private, no-store" } as const;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type SupplierRouteContext = { workspaceId: string; userId: string; role: SupplierRole };
type Options = { namespace: string; limit: number; windowMs: number; role: SupplierRole };

const json = (body: unknown, status: number) => Response.json(body, { status, headers: NO_STORE });

/**
 * The checks every supplier route runs, in order: same-site, preview enabled, rate limit, signed in, database ready,
 * workspace allowed into the preview, and role. A workspace outside the preview gets 404, never a hint.
 */
export async function runSupplierRoute(request: Request, options: Options, handler: (context: SupplierRouteContext) => Promise<Response>): Promise<Response> {
  const crossSite = rejectCrossSiteMutation(request);
  if (crossSite) return crossSite;
  if (!supplierPreviewEnabled()) return json({ error: "Not found." }, 404);
  const limit = await rateLimit(request, { namespace: options.namespace, limit: options.limit, windowMs: options.windowMs });
  if (!limit.allowed) return rateLimitExceeded(limit);
  const session = await readCurrentSession(request);
  if (!session) return json({ error: "Sign in to use your workspace." }, 401);
  if (!session.workspaceId) return json({ error: "Your session has no workspace. Sign in again." }, 400);
  const target = request.headers.get("X-Vognary-Workspace");
  if (target !== null && target !== session.workspaceId) return json({ error: "This request belongs to another workspace. Reload the page." }, 403);
  if (!isDatabaseConfigured()) return json({ status: "not-configured", requiredEnv: ["DATABASE_URL"] }, 501);
  if (!supplierAccess(session.workspaceId).allowed) return json({ error: "Not found." }, 404);
  const membership = await getWorkspaceMembership(session.userId, session.workspaceId);
  if (!membership) return json({ error: "Workspace access denied." }, 403);
  if (RANK[membership.role] < RANK[options.role]) return json({ error: "Ask a workspace owner to do this." }, 403);
  try {
    return await handler({ workspaceId: session.workspaceId, userId: session.userId, role: membership.role });
  } catch (error) {
    if (error instanceof SupplierError) return json({ error: error.message, code: error.code }, error.status);
    if (error instanceof RequestBodyTooLargeError) return json({ error: "That is too large to send in one go.", code: "too-large" }, 413);
    if (error instanceof UnsupportedContentTypeError) return json({ error: "Send this as JSON.", code: "unsupported" }, 415);
    const code = typeof error === "object" && error !== null && "code" in error ? String((error as { code: unknown }).code) : "";
    if (code === "40001") return json({ error: "Someone else updated this at the same moment. Reload and try again.", code: "conflict" }, 409);
    await reportServerError(error, {
      path: new URL(request.url).pathname,
      method: request.method,
      headers: { "user-agent": request.headers.get("user-agent") ?? undefined },
    }, { boundary: "supplier-api" }).catch(() => undefined);
    return json({ error: "Something went wrong saving this. Nothing was changed. Try again.", code: "unknown" }, 500);
  }
}

/** JSON with exact rupee amounts: bigint paise travel as {"$p": "digits"}. */
export function wireResponse(value: unknown, status = 200): Response {
  return new Response(encodeWire(value), { status, headers: { "content-type": "application/json; charset=utf-8", ...NO_STORE } });
}

export async function readWireBody(request: Request, maxBytes: number): Promise<unknown> {
  assertContentType(request, "application/json");
  const text = await readLimitedText(request, maxBytes);
  try {
    return decodeWire(text);
  } catch {
    throw new SupplierError("invalid", "The request was not valid JSON.");
  }
}

export async function readFormBody(request: Request, maxBytes: number): Promise<FormData> {
  const type = request.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("multipart/form-data")) throw new SupplierError("unsupported", "Send the dispatch as a form with photos.");
  const bytes = await readLimitedBytes(request, maxBytes);
  try {
    return await new Response(new Uint8Array(bytes), { headers: { "content-type": type } }).formData();
  } catch {
    throw new SupplierError("invalid", "The dispatch form could not be read.");
  }
}

export function requireUuid(value: string, label: string): string {
  if (!uuid.test(value)) throw new SupplierError("not-found", `${label} was not found.`);
  return value;
}

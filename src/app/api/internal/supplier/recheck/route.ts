import { rateLimit, rateLimitExceeded } from "@/lib/rate-limit";
import { isDatabaseConfigured } from "@/lib/server/database";
import { requireCronSecret, requireInternalSecret } from "@/lib/server/internal-auth";
import { reportServerError } from "@/lib/server/monitoring";
import { isResendConfigured, sendWithResend } from "@/lib/server/resend-mailer";
import {
  checkSupplierWorkspace,
  digestEmail,
  listSupplierWorkspaceIds,
  loadSupplierWorkspace,
  readDigestRecipients,
} from "@/lib/server/supplier-store";
import { supplierCronWorkspaceFilter, supplierPreviewEnabled } from "@/lib/supplier/gate";
import { indiaToday } from "@/lib/supplier/workspace-types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;
const headers = { "cache-control": "no-store" };

export async function GET(request: Request) {
  return requireCronSecret(request) ?? run(request);
}

export async function POST(request: Request) {
  return requireInternalSecret(request) ?? run(request);
}

/** Rechecks every allowed supplier workspace for today. The weekly email goes out on Mondays (India time), only when switched on. */
async function run(request: Request) {
  // Supplier tables may not exist where the preview is off, so stop before any query.
  if (!supplierPreviewEnabled()) return Response.json({ status: "not-found" }, { status: 404, headers });
  const limit = await rateLimit(request, { namespace: "supplier-recheck", limit: 10, windowMs: 60_000 });
  if (!limit.allowed) return rateLimitExceeded(limit);
  if (!isDatabaseConfigured()) return Response.json({ status: "not-configured", requiredEnv: ["DATABASE_URL"] }, { status: 501, headers });
  const asOf = indiaToday();
  const monday = new Date(`${asOf}T00:00:00Z`).getUTCDay() === 1;
  const sendEmail = monday && process.env.VOGNARY_SUPPLIER_DIGEST_EMAIL === "1" && isResendConfigured();
  const workspaceIds = supplierCronWorkspaceFilter(await listSupplierWorkspaceIds());
  let checked = 0;
  let emailed = 0;
  const failures: string[] = [];
  for (const workspaceId of workspaceIds) {
    try {
      await checkSupplierWorkspace(workspaceId, null, "schedule", asOf);
      checked++;
      if (!sendEmail) continue;
      const recipients = await readDigestRecipients(workspaceId);
      if (!recipients.weeklyEmail || !recipients.emails.length) continue;
      const view = await loadSupplierWorkspace(workspaceId, "viewer", asOf);
      const message = digestEmail(view.digest, recipients.settings.businessName);
      for (const email of recipients.emails) {
        await sendWithResend({ email, idempotencyKey: `supplier-digest:${workspaceId}:${asOf}:${email}`, message });
        emailed++;
      }
    } catch (error) {
      failures.push(workspaceId);
      await reportServerError(error, { path: "/api/internal/supplier/recheck", method: request.method, headers: {} }, { boundary: "supplier-recheck", workspaceId }).catch(() => undefined);
    }
  }
  return Response.json(
    { status: failures.length ? "completed-with-failures" : "completed", asOf, checked, emailed, failed: failures.length },
    { status: failures.length ? 207 : 200, headers },
  );
}

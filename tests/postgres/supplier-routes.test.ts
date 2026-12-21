import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";

import { GET as recheck } from "../../src/app/api/internal/supplier/recheck/route";
import { PATCH as patchCase } from "../../src/app/api/supplier/cases/[caseId]/route";
import { GET as packet } from "../../src/app/api/supplier/cases/[caseId]/packet/route";
import { POST as openCase } from "../../src/app/api/supplier/cases/route";
import { POST as check } from "../../src/app/api/supplier/check/route";
import { DELETE as deleteData } from "../../src/app/api/supplier/data/route";
import { GET as photo } from "../../src/app/api/supplier/dispatches/[dispatchId]/photos/[role]/route";
import { POST as dispatch } from "../../src/app/api/supplier/dispatches/route";
import { POST as saveRule } from "../../src/app/api/supplier/rules/route";
import { PUT as saveSettings } from "../../src/app/api/supplier/settings/route";
import { DELETE as removeSource } from "../../src/app/api/supplier/sources/[sourceId]/route";
import { POST as upload } from "../../src/app/api/supplier/sources/route";
import { GET as workspace } from "../../src/app/api/supplier/workspace/route";
import { getDatabasePool } from "../../src/lib/server/database";
import { createSessionCookie } from "../../src/lib/server/session";
import type { LeakRecord, RecordKind } from "../../src/lib/supplier/leak-import";
import { decodeWire, encodeWire } from "../../src/lib/supplier/wire";
import type { CaseView, SupplierWorkspace } from "../../src/lib/supplier/workspace-types";

const ORIGIN = "http://127.0.0.1:3252";
const rupees = (value: number) => BigInt(value) * BigInt(100);

type Row = Omit<LeakRecord, "kind" | "source" | "place" | "buyer" | "reason" | "ref"> & Partial<Pick<LeakRecord, "place" | "buyer" | "reason" | "ref">>;
function file(kind: RecordKind, fileName: string, rows: Row[]) {
  return {
    kind,
    origin: "sheet",
    fileName,
    headers: ["Invoice", "Amount", "Date"],
    mapping: { invoiceNo: 0, amount: 1, date: 2 },
    skipped: 0,
    records: rows.map((row, index) => ({
      kind, buyer: null, reason: null, ref: null, place: null, ...row,
      source: { kind, file: fileName, line: index + 2 },
    })),
  };
}

const invoices = file("invoice", "synthetic-invoices.csv", [
  { invoiceNo: "SYN-101", amount: rupees(1_000_000), date: "2025-01-05", buyer: "Synthetic Mart", place: "Pune DC" },
  { invoiceNo: "SYN-102", amount: rupees(500_000), date: "2025-01-10", buyer: "Synthetic Mart", place: "Pune DC" },
]);
const deductions = file("deduction", "synthetic-deductions.csv", [
  { invoiceNo: "SYN-101", amount: rupees(30_000), date: "2025-02-10", reason: "Shortage", ref: "DN-1" },
  { invoiceNo: "SYN-101", amount: rupees(20_000), date: "2025-02-10", reason: "Promotion", ref: "DN-2" },
]);
const paymentsQ1 = file("payment", "synthetic-payments-jan-mar.csv", [
  { invoiceNo: "SYN-101", amount: rupees(950_000), date: "2025-02-10", ref: "UTR-1" },
]);
const paymentsH1 = file("payment", "synthetic-payments-jan-jun.csv", [
  { invoiceNo: "SYN-101", amount: rupees(950_000), date: "2025-02-10", ref: "UTR-1" },
  { invoiceNo: "SYN-102", amount: rupees(200_000), date: "2025-05-02", ref: "UTR-2" },
]);

test("supplier workspace routes: files, checks, cases, recovery, dispatch proof, rules and deletion", {
  skip: !process.env.DATABASE_URL,
}, async () => {
  const pool = getDatabasePool();
  const keys = ["VOGNARY_SUPPLIER_PREVIEW", "VOGNARY_SUPPLIER_WORKSPACE_IDS", "CRON_SECRET"] as const;
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  const ownerId = randomUUID();
  const viewerId = randomUUID();
  const outsiderId = randomUUID();
  const workspaceId = randomUUID();
  const otherWorkspaceId = randomUUID();
  for (const [id, label] of [[ownerId, "owner"], [viewerId, "viewer"], [outsiderId, "outsider"]]) {
    await pool.query("insert into users (id,email) values ($1,$2)", [id, `supplier-${label}-${id}@example.test`]);
  }
  await pool.query("insert into workspaces (id,owner_user_id,name) values ($1,$2,'Synthetic supplier'), ($3,$4,'Other synthetic supplier')", [workspaceId, ownerId, otherWorkspaceId, outsiderId]);
  await pool.query("insert into workspace_members (workspace_id,user_id,role) values ($1,$2,'owner'), ($1,$3,'viewer'), ($4,$5,'owner')", [workspaceId, ownerId, viewerId, otherWorkspaceId, outsiderId]);
  const headersFor = async (userId: string, ws: string) => {
    const cookie = await createSessionCookie({ userId, workspaceId: ws });
    return { cookie: `${cookie.name}=${encodeURIComponent(cookie.value)}`, origin: ORIGIN, "content-type": "application/json" };
  };
  const owner = await headersFor(ownerId, workspaceId);
  const viewer = await headersFor(viewerId, workspaceId);
  const outsider = await headersFor(outsiderId, otherWorkspaceId);
  const url = (path: string) => `${ORIGIN}/api/supplier/${path}`;
  const send = (method: string, path: string, headers: Record<string, string>, body?: unknown) =>
    new Request(url(path), { method, headers, body: body === undefined ? undefined : encodeWire(body) });
  const read = async <T>(response: Response) => decodeWire<T>(await response.text());
  const params = <T>(value: T) => ({ params: Promise.resolve(value) });

  try {
    Object.assign(process.env, { VOGNARY_SUPPLIER_PREVIEW: "0", VOGNARY_SUPPLIER_WORKSPACE_IDS: "*", CRON_SECRET: "synthetic-cron-credential-for-supplier-test" });
    assert.equal((await workspace(send("GET", "workspace", owner))).status, 404, "preview off hides the workspace");
    process.env.VOGNARY_SUPPLIER_PREVIEW = "1";
    process.env.VOGNARY_SUPPLIER_WORKSPACE_IDS = otherWorkspaceId;
    assert.equal((await workspace(send("GET", "workspace", owner))).status, 404, "an unlisted workspace gets nothing");
    process.env.VOGNARY_SUPPLIER_WORKSPACE_IDS = "*";

    const empty = await read<SupplierWorkspace>(await workspace(send("GET", "workspace", owner)));
    assert.equal(empty.sources.length, 0);
    assert.equal(empty.trialDay, null);
    assert.equal((await workspace(new Request(url("workspace"), { headers: { origin: ORIGIN } }))).status, 401);
    assert.equal((await upload(send("POST", "sources", viewer, invoices))).status, 403, "a viewer cannot add files");
    assert.equal((await upload(send("POST", "sources", { ...owner, origin: "https://elsewhere.example" }, invoices))).status, 403, "cross-site writes are refused");
    assert.equal((await upload(send("POST", "sources", owner, { ...invoices, records: [{ ...invoices.records[0], amount: 5 }] }))).status, 400);

    const first = await upload(send("POST", "sources", owner, invoices));
    assert.equal(first.status, 201);
    const again = await read<{ result: { status: string; sourceId: string } }>(await upload(send("POST", "sources", owner, { ...invoices, fileName: "renamed-copy.csv" })));
    assert.equal(again.result.status, "exists", "the same rows under a new name are the same file");
    await upload(send("POST", "sources", owner, deductions));
    let view = (await read<{ workspace: SupplierWorkspace }>(await upload(send("POST", "sources", owner, paymentsQ1)))).workspace;
    assert.equal(view.sources.length, 3);
    assert.equal(view.trialDay, 1);
    assert.equal(view.recordCount, 5);
    const unpaid = view.report.findings.find(finding => finding.type === "unpaid" && finding.invoiceNo === "SYN-102");
    assert.ok(unpaid, "the unpaid invoice is found");
    assert.equal(unpaid.amount, rupees(500_000));
    const cutIds = view.report.findings.filter(finding => finding.invoiceNo === "SYN-101").map(finding => finding.type).sort();
    assert.deepEqual(cutIds, ["check-cut", "shortage-no-receipt"]);
    assert.equal(view.checks.length, 3, "each saved file runs a check");

    assert.equal((await openCase(send("POST", "cases", viewer, { findingId: unpaid.id }))).status, 403);
    assert.equal((await openCase(send("POST", "cases", owner, { findingId: "unpaid:NOPE" }))).status, 404);
    const opened = await openCase(send("POST", "cases", owner, { findingId: unpaid.id }));
    assert.equal(opened.status, 201);
    const item = (await read<{ case: CaseView }>(opened)).case;
    const reopened = await openCase(send("POST", "cases", owner, { findingId: unpaid.id }));
    assert.equal(reopened.status, 200);
    assert.equal((await read<{ case: CaseView }>(reopened)).case.id, item.id, "opening twice returns the same case");

    const caseParams = params({ caseId: item.id });
    const sent = await patchCase(send("PATCH", `cases/${item.id}`, owner, { version: 1, action: { type: "sent" } }), caseParams);
    assert.equal(sent.status, 200);
    assert.equal((await read<{ case: CaseView }>(sent)).case.version, 2);
    const stale = await patchCase(send("PATCH", `cases/${item.id}`, owner, { version: 1, action: { type: "note", text: "Called accounts" } }), caseParams);
    assert.equal(stale.status, 409, "a stale version is refused");
    assert.equal((await patchCase(send("PATCH", `cases/${item.id}`, outsider, { version: 2, action: { type: "sent" } }), caseParams)).status, 404, "another workspace cannot see the case");

    view = (await read<{ workspace: SupplierWorkspace }>(await upload(send("POST", "sources", owner, paymentsH1)))).workspace;
    assert.equal(view.overlapping, 1, "the Jan–Jun export repeats one Jan–Mar row, counted once");
    assert.equal(view.recordCount, 6);
    let tracked = view.cases.find(entry => entry.id === item.id)!;
    assert.equal(tracked.recovered, rupees(200_000), "the new payment counts as recovered");
    assert.deepEqual(tracked.recoveredRows, [{ kind: "payment", file: "synthetic-payments-jan-jun.csv", line: 3 }]);
    assert.equal(tracked.events.at(-1)?.kind, "recovered");
    assert.equal(tracked.version, 3);

    const partial = await patchCase(send("PATCH", `cases/${item.id}`, owner, { version: 3, action: { type: "outcome", status: "partial", agreed: rupees(200_000) } }), caseParams);
    assert.equal(partial.status, 200);
    tracked = (await read<{ case: CaseView }>(partial)).case;
    assert.equal(tracked.status, "partial");
    assert.equal(tracked.agreed, rupees(200_000));
    assert.equal((await patchCase(send("PATCH", `cases/${item.id}`, owner, { version: 4, action: { type: "outcome", status: "accepted" } }), caseParams)).status, 409);

    const html = await packet(send("GET", `cases/${item.id}/packet`, viewer), caseParams);
    assert.equal(html.status, 200);
    assert.match(html.headers.get("content-security-policy") ?? "", /default-src 'none'/);
    const page = await html.text();
    assert.match(page, /Invoice SYN-102/);
    assert.match(page, /synthetic-invoices\.csv<br>row 3/);

    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6]);
    const form = (clientId: string, bytes: Uint8Array) => {
      const body = new FormData();
      Object.entries({ clientId, invoiceNo: "SYN-101", cartons: "400", vehicleNo: "MH12AB1234", transporter: "Synthetic Roadways", place: "Pune DC", dispatchedAt: new Date().toISOString() })
        .forEach(([key, value]) => body.set(key, value));
      body.set("seal", new Blob([new Uint8Array(bytes)], { type: "image/jpeg" }), "seal.jpg");
      return new Request(url("dispatches"), { method: "POST", headers: { cookie: owner.cookie, origin: ORIGIN }, body });
    };
    const saved = await dispatch(form("device-0001-abc", jpeg));
    assert.equal(saved.status, 201);
    const dispatchId = (await read<{ id: string }>(saved)).id;
    assert.equal((await dispatch(form("device-0001-abc", jpeg))).status, 200, "a retried dispatch is saved once");
    assert.equal((await dispatch(form("device-0002-abc", new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4, 5, 6, 7, 8])))).status, 415);
    const image = await photo(send("GET", `dispatches/${dispatchId}/photos/seal`, viewer), params({ dispatchId, role: "seal" }));
    assert.equal(image.status, 200);
    assert.equal(image.headers.get("content-type"), "image/jpeg");
    assert.deepEqual(new Uint8Array(await image.arrayBuffer()), jpeg);
    assert.equal((await photo(send("GET", `dispatches/${dispatchId}/photos/seal`, outsider), params({ dispatchId, role: "seal" }))).status, 404);

    const ruled = await read<{ workspace: SupplierWorkspace }>(await saveRule(send("POST", "rules", owner, {
      buyerName: "Synthetic Mart", paymentTermsDays: 45, disputeWindowDays: 30, allowances: { promotion: { kind: "none" } },
    })));
    assert.ok(ruled.workspace.report.findings.some(finding => finding.type === "cut-not-allowed" && finding.amount === rupees(20_000)));
    assert.equal((await saveRule(send("POST", "rules", viewer, { buyerName: "Synthetic Mart", allowances: {} }))).status, 403);
    assert.equal((await saveRule(send("POST", "rules", owner, { buyerName: "Synthetic Mart", allowances: { promotion: { kind: "percent", basisPoints: 20_000 } } }))).status, 400);

    const settled = await read<{ workspace: SupplierWorkspace }>(await saveSettings(send("PUT", "settings", owner, {
      businessName: "Synthetic Foods", paymentTermsDays: 30, disputeWindowDays: 45, language: "hi", weeklyEmail: false,
    })));
    assert.equal(settled.workspace.settings.language, "hi");

    await assert.rejects(pool.query("update supplier_rows set amount_paise = 1 where workspace_id = $1", [workspaceId]), /immutable/);
    await assert.rejects(pool.query("update supplier_checks set red_paise = 0 where workspace_id = $1", [workspaceId]), /immutable/);
    await assert.rejects(pool.query("update supplier_case_events set kind = 'note' where workspace_id = $1", [workspaceId]), /immutable/);
    await assert.rejects(pool.query("update supplier_cases set amount_paise = 1, version = version + 1 where workspace_id = $1", [workspaceId]), /keeps the finding/);
    await assert.rejects(pool.query("update supplier_sources set file_name = 'x' where workspace_id = $1", [workspaceId]), /removed or restored/);

    const q1 = view.sources.find(source => source.fileName === "synthetic-payments-jan-mar.csv")!;
    const removed = await read<{ workspace: SupplierWorkspace }>(await removeSource(send("DELETE", `sources/${q1.id}`, owner), params({ sourceId: q1.id })));
    assert.equal(removed.workspace.recordCount, 6, "removing the shorter overlapping export loses nothing");
    assert.equal((await removeSource(send("DELETE", `sources/${q1.id}`, owner), params({ sourceId: q1.id }))).status, 404);
    const restored = await read<{ result: { status: string } }>(await upload(send("POST", "sources", owner, paymentsQ1)));
    assert.equal(restored.result.status, "restored");

    const manual = await read<{ workspace: SupplierWorkspace }>(await check(send("POST", "check", owner)));
    assert.equal(manual.workspace.checks[0].reason, "manual");
    assert.equal((await recheck(new Request(`${ORIGIN}/api/internal/supplier/recheck`))).status, 401);
    const scheduled = await recheck(new Request(`${ORIGIN}/api/internal/supplier/recheck`, { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } }));
    assert.equal(scheduled.status, 200);
    assert.ok((await scheduled.json()).checked >= 1);

    assert.equal((await deleteData(send("DELETE", "data", viewer, { confirm: "delete" }))).status, 403);
    assert.equal((await deleteData(send("DELETE", "data", owner, {}))).status, 400);
    assert.equal((await deleteData(send("DELETE", "data", owner, { confirm: "delete" }))).status, 200);
    const left = await pool.query(
      "select (select count(*) from supplier_rows where workspace_id = $1)::int + (select count(*) from supplier_cases where workspace_id = $1)::int + (select count(*) from supplier_dispatch_photos where workspace_id = $1)::int as total",
      [workspaceId],
    );
    assert.equal(left.rows[0].total, 0);
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
    await pool.query("delete from workspaces where id = any($1::uuid[])", [[workspaceId, otherWorkspaceId]]);
    await pool.query("delete from users where id = any($1::uuid[])", [[ownerId, viewerId, outsiderId]]);
  }
});

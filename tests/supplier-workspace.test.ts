import assert from "node:assert/strict";
import test from "node:test";

import { GET as recheck } from "@/app/api/internal/supplier/recheck/route";
import { GET as workspaceView } from "@/app/api/supplier/workspace/route";
import { POST as addSource } from "@/app/api/supplier/sources/route";
import { supplierAccess, supplierCronWorkspaceFilter, supplierPreviewEnabled } from "@/lib/supplier/gate";
import { decodeWire, encodeWire } from "@/lib/supplier/wire";
import { contentFingerprint, validateUpload, UPLOAD_LIMITS } from "@/lib/supplier/upload";

const workspace = "3f0c9d1e-2b4a-4c6d-8e9f-0a1b2c3d4e5f";
const cleared = {
  status: "passed",
  retestStatus: "passed",
  assessedAt: "2026-09-01",
  retestedAt: "2026-09-02",
  assessedCommitSha: "a".repeat(40),
  deployedCommitSha: "a".repeat(40),
  reportSha256: "b".repeat(64),
  retestSha256: "c".repeat(64),
  openCriticalHigh: "0",
  openDataImpactingMedium: "0",
};

test("supplier workspaces are closed unless the preview flag is on and the workspace is listed", () => {
  assert.deepEqual(supplierAccess(workspace, { preview: undefined, value: "*", nodeEnv: "development" }), { allowed: false, reason: "preview-off" });
  assert.deepEqual(supplierAccess(workspace, { preview: "1", value: "", nodeEnv: "development" }), { allowed: false, reason: "not-listed" });
  assert.deepEqual(supplierAccess("not-a-uuid", { preview: "1", value: "*", nodeEnv: "development" }), { allowed: false, reason: "not-listed" });
  assert.deepEqual(supplierAccess(workspace, { preview: "1", value: "*", nodeEnv: "test" }), { allowed: true, reason: null });
  assert.deepEqual(supplierAccess(workspace, { preview: "1", value: workspace.toUpperCase(), nodeEnv: "development" }), { allowed: true, reason: null });
});

test("the public release cannot turn on private preview by setting a production flag", () => {
  assert.equal(supplierPreviewEnabled({ preview: "1", nodeEnv: "production" }), false);
  assert.equal(supplierPreviewEnabled({ preview: "1", nodeEnv: "development" }), true);
  assert.equal(supplierPreviewEnabled({ preview: "1", nodeEnv: undefined }), false);
});

test("production never accepts a wildcard and needs a cleared security assessment for a listed workspace", () => {
  assert.deepEqual(supplierAccess(workspace, { preview: "1", value: "*", nodeEnv: "production", assessment: cleared }), { allowed: false, reason: "not-listed" });
  assert.deepEqual(supplierAccess(workspace, { preview: "1", value: workspace, nodeEnv: "production", assessment: null }), { allowed: false, reason: "security-assessment" });
  assert.deepEqual(supplierAccess(workspace, { preview: "1", value: workspace, nodeEnv: "production", assessment: { ...cleared, openCriticalHigh: "1" } }), { allowed: false, reason: "security-assessment" });
  assert.deepEqual(supplierAccess(workspace, { preview: "1", value: workspace, nodeEnv: "production", assessment: cleared }), { allowed: true, reason: null });
  assert.deepEqual(supplierAccess(workspace, { preview: "1", value: `${workspace},oops`, nodeEnv: "development" }), { allowed: false, reason: "not-listed" });
});

test("the scheduled recheck only visits workspaces the gate allows", () => {
  const other = "11111111-2222-4333-8444-555555555555";
  assert.deepEqual(supplierCronWorkspaceFilter([workspace, other], { preview: "1", value: workspace, nodeEnv: "development" }), [workspace]);
  assert.deepEqual(supplierCronWorkspaceFilter([workspace, other], { preview: "1", value: "*", nodeEnv: "test" }), [workspace, other]);
  assert.deepEqual(supplierCronWorkspaceFilter([workspace], { preview: "0", value: "*", nodeEnv: "test" }), []);
});

test("public samples do not enable workspace access, file intake or scheduled rechecks", async () => {
  const previous = { preview: process.env.VOGNARY_SUPPLIER_PREVIEW, secret: process.env.CRON_SECRET };
  process.env.VOGNARY_SUPPLIER_PREVIEW = "0";
  process.env.CRON_SECRET = "synthetic-cron-credential-for-gate-test";
  try {
    const response = await recheck(new Request("http://127.0.0.1/api/internal/supplier/recheck", { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } }));
    assert.equal(response.status, 404);
    assert.equal((await workspaceView(new Request("https://vognary.test/api/supplier/workspace"))).status, 404);
    assert.equal((await addSource(new Request("https://vognary.test/api/supplier/sources", { method: "POST" }))).status, 404);
  } finally {
    if (previous.preview === undefined) delete process.env.VOGNARY_SUPPLIER_PREVIEW;
    else process.env.VOGNARY_SUPPLIER_PREVIEW = previous.preview;
    if (previous.secret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = previous.secret;
  }
});

test("wire encoding round-trips exact paise without confusing them with text", () => {
  const value = { amount: BigInt("-123456789012345"), invoiceNo: "123n", nested: [{ cut: BigInt(5) }], none: null };
  const text = encodeWire(value);
  assert.equal(typeof text, "string");
  assert.deepEqual(decodeWire(text), value);
  assert.deepEqual(decodeWire('{"$p":"12","other":1}'), { $p: "12", other: 1 });
});

test("uploads are validated row by row and fingerprinted by content, not file name", () => {
  const record = { kind: "invoice", invoiceNo: "INV-1", amount: { $p: "1000000" }, date: "2026-08-01", buyer: "Test Buyer", reason: null, ref: null, place: "DC North", source: { kind: "invoice", file: "a.csv", line: 2 } };
  const body = { kind: "invoice", origin: "sheet", fileName: "a.csv", headers: ["Invoice No", "Amount"], mapping: { invoiceNo: 0, amount: 1 }, skipped: 0, records: [record] };
  const ok = validateUpload(decodeWire(JSON.stringify(body)));
  assert.equal(ok.ok, true);
  if (!ok.ok) return;
  assert.equal(ok.upload.records[0].amount, BigInt(1000000));
  assert.equal(ok.upload.records[0].source.file, "a.csv");

  const renamed = validateUpload(decodeWire(JSON.stringify({ ...body, fileName: "b.csv", records: [{ ...record, source: { ...record.source, file: "b.csv" } }] })));
  assert.ok(renamed.ok);
  if (renamed.ok) assert.equal(contentFingerprint(renamed.upload), contentFingerprint(ok.upload));

  const bad = [
    { ...body, kind: "receipts" },
    { ...body, records: [] },
    { ...body, records: [{ ...record, kind: "payment" }] },
    { ...body, records: [{ ...record, invoiceNo: " " }] },
    { ...body, records: [{ ...record, amount: 10 }] },
    { ...body, records: [{ ...record, date: "2026-02-30" }] },
    { ...body, records: [{ ...record, buyer: "x".repeat(201) }] },
    { ...body, records: Array.from({ length: UPLOAD_LIMITS.records + 1 }, () => record) },
    { ...body, fileName: "" },
  ];
  for (const candidate of bad) assert.equal(validateUpload(decodeWire(JSON.stringify(candidate))).ok, false, JSON.stringify(candidate).slice(0, 120));
});

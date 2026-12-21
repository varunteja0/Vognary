import assert from "node:assert/strict";
import test from "node:test";
import { verifyShipment } from "../src/lib/supplier/verify";
import { examples, evidenceSteps } from "../src/lib/supplier/examples";
import { GET } from "../src/app/api/shortages/packet/route";

test("dispatch and settlement benchmark: same count gap, different evidence and decisions", () => {
  const results = examples.map(example => {
    const { decision, openMinor } = verifyShipment(example);
    return [example.id, decision, openMinor];
  });
  assert.deepEqual(results, [
    ["S01", "PACK_RECORD_COMPLETE", "0"],
    ["S02", "REVIEW_SHORT_SHIP", "0"],
    ["S03", "REVIEW_DUPLICATE_ID", "0"],
    ["S04", "REVIEW_UNIT_MAPPING", "0"],
    ["S05", "INSUFFICIENT_EVIDENCE", "200000"],
    ["S06", "REVIEW_DISPUTE", "200000"],
    ["S07", "REVIEW_VALID_DEDUCTION", "200000"],
    ["S08", "REVERSED_NOT_CASH_VERIFIED", "0"],
    ["S09", "REVIEW_RESIDUAL", "50000"],
    ["S10", "REVIEW_DISPUTE", "200000"],
    ["S11", "AMBIGUOUS_LINK", "200000"],
    ["S12", "CASH_VERIFIED_BASELINE", "0"],
  ]);
});

test("a matching signature changes the evidence, not a fixture id or assumed recovery", () => {
  const source = examples[4];
  const updated = verifyShipment({ ...source, signedUnits: 100 });
  assert.equal(updated.decision, "REVIEW_DISPUTE");
  assert.equal(updated.openMinor, "200000");
  assert.equal(verifyShipment({ ...source, signedUnits: 96 }).decision, "INSUFFICIENT_EVIDENCE");
  assert.equal(verifyShipment({ ...source, signedUnits: 100, reportedUnits: 100 }).decision, "REVIEW_DISPUTE");
});

test("paise survive duplicate reports; conflicting, over-reversed and orphan lines fail closed", () => {
  const source = examples[8];
  const [debit, reversal] = source.entries;
  const adjusted = { ...reversal, minor: "199999" };
  const verify = (...entries: typeof source.entries) => verifyShipment({ ...source, entries });
  assert.equal(verify(adjusted, debit, debit, adjusted).openMinor, "1");
  assert.throws(() => verify(debit, { ...debit, minor: "2" }), /conflict/i);
  assert.throws(() => verify(debit, { ...reversal, minor: "200001" }), /exceed/i);
  assert.throws(() => verify(reversal), /debit/i);
  assert.throws(() => verify({ ...debit, minor: "-1" }), /minor units/);
  assert.throws(() => verifyShipment({ ...source, invoiceUnits: 0.5 }), /units/);
});

test("a short pack alone cannot validate a debit of the wrong value or a different shipment", () => {
  const source = examples[6];
  const [debit] = source.entries;
  assert.equal(verifyShipment({ ...source, entries: [{ ...debit, minor: "199999" }] }).decision, "INSUFFICIENT_EVIDENCE");
  assert.equal(verifyShipment({ ...source, shipmentId: "other" }).decision, "AMBIGUOUS_LINK");
});

test("a controller can follow a single shipment through new evidence without losing the original reports", () => {
  assert.deepEqual(evidenceSteps.map(({ shipment: step }) => {
    const review = verifyShipment(step);
    return [step.shipmentId, step.reportedUnits, review.decision, review.openMinor];
  }), [
    ["SHIP-S05", 96, "INSUFFICIENT_EVIDENCE", "200000"],
    ["SHIP-S05", 96, "REVIEW_DISPUTE", "200000"],
    ["SHIP-S05", 96, "REVIEW_RESIDUAL", "50000"],
  ]);
});

test("packets require a fixed case and human choice, never caller-provided financial values", async t => {
  const previous = process.env.VOGNARY_SUPPLIER_PREVIEW;
  t.after(() => {
    if (previous === undefined) delete process.env.VOGNARY_SUPPLIER_PREVIEW;
    else process.env.VOGNARY_SUPPLIER_PREVIEW = previous;
  });
  const packet = (params: string) => GET(new Request(`https://vognary.test/api/shortages/packet?${params}`));
  process.env.VOGNARY_SUPPLIER_PREVIEW = "0";
  assert.equal(packet("case=S09&choice=accept").status, 404);
  process.env.VOGNARY_SUPPLIER_PREVIEW = "1";
  for (const params of ["case=S09", "case=other&choice=accept", "case=S09&choice=file",
    "case=S09&choice=accept&amount=123", "case=S09&case=S08&choice=accept"]) {
    assert.equal(packet(params).status, 400);
  }
  const result = packet("case=S09&choice=refer");
  assert.match(result.headers.get("content-disposition") ?? "", /attachment.*S09/);
  const text = await result.text();
  assert.match(text, /Synthetic/);
  assert.match(text, /DN-S09/);
  assert.match(text, /CR-S09/);
  assert.match(text, /Open deduction: INR 500/);
  assert.match(text, /Second review/);
  const partial = await packet("case=S05-partial&choice=accept").text();
  assert.match(partial, /INV-S05 /);
  assert.match(partial, /CR-S05/);
  assert.match(partial, /Open deduction: INR 500/);
});

import type { Shipment } from "./verify";

// Synthetic cases from the founder's supplier benchmark. Each is independent.
function example(id: string, overrides: Partial<Shipment> = {}): Shipment {
  const shipmentId = `SHIP-${id}`;
  return {
    id, shipmentId, order: { count: 10, unitsPerCase: 10 }, invoiceUnits: 100,
    unitPriceMinor: "50000", carrierCartons: 10, cartons: manifest(),
    reportedUnits: null, signedUnits: null, entries: [], ...overrides,
  };
}

function manifest(last = 10) {
  return Array.from({ length: 10 }, (_, i) => ({ id: `BOX-${i + 1}`, units: i === 9 ? last : 10 }));
}

function settlement(id: string, receipt: Partial<Shipment> = {}, reversal?: string) {
  const shipmentId = `SHIP-${id}`;
  const debit = { id: `DN-${id}`, minor: "200000", shipmentId };
  return example(id, {
    signedUnits: 100, reportedUnits: 100,
    entries: reversal ? [debit, { id: `CR-${id}`, minor: reversal, shipmentId, reverses: debit.id }] : [debit],
    ...receipt,
  });
}

const duplicate = settlement("S10");
const ambiguous = settlement("S11");
const disputed = settlement("S05", { reportedUnits: 96, signedUnits: null });

export const evidenceSteps = [
  { key: "S05", label: "Buyer report", shipment: disputed },
  { key: "S05-signed", label: "Signed receipt", shipment: settlement("S05", { reportedUnits: 96 }) },
  { key: "S05-partial", label: "Partial reversal", shipment: settlement("S05", { reportedUnits: 96 }, "150000") },
];

export const examples: Shipment[] = [
  example("S01"),
  example("S02", { cartons: manifest(6) }),
  example("S03", { cartons: manifest().map((box, i) => i === 9 ? { ...box, id: "BOX-9" } : box) }),
  example("S04", { order: { count: 10, unitsPerCase: null } }),
  disputed,
  settlement("S06"),
  settlement("S07", { cartons: manifest(6), reportedUnits: 96, signedUnits: 96 }),
  settlement("S08", {}, "200000"),
  settlement("S09", {}, "150000"),
  { ...duplicate, entries: [...duplicate.entries, ...duplicate.entries] },
  { ...ambiguous, entries: ambiguous.entries.map(row => ({ ...row, shipmentId: null })) },
  settlement("S12", { baselineDeposit: { reference: "BANK-S12", reversalId: "CR-S12", minor: "200000" } }, "200000"),
];

export function packetExample(key: string) {
  return evidenceSteps.find(step => step.key === key)?.shipment ?? examples.find(example => example.id === key);
}

import { addMinorUnits, parsePositiveMinorUnits } from "../commitment-control/money";

type Entry = {
  id: string;
  minor: string;
  // Null means the report identifies an invoice but not a unique shipment.
  shipmentId: string | null;
  reverses?: string;
};

export type Shipment = {
  id: string;
  shipmentId: string;
  order: { count: number; unitsPerCase: number | null };
  invoiceUnits: number;
  unitPriceMinor: string;
  cartons: { id: string; units: number }[];
  carrierCartons: number;
  reportedUnits: number | null;
  signedUnits: number | null;
  entries: Entry[];
  baselineDeposit?: { reference: string; minor: string; reversalId: string };
};

function count(value: number, label: string) {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error(`Check ${label}: expected whole non-negative units.`);
  return value;
}

// One INR invoice line and one shortage debit, possibly repeated across exports.
function reconcile(entries: Entry[]) {
  const unique = new Map<string, Entry>();
  for (const row of entries) {
    if (!row.id.trim() || row.reverses === "") throw new Error("Missing debit or reversal identifier.");
    const existing = unique.get(row.id);
    if (existing && (row.minor !== existing.minor || row.reverses !== existing.reverses ||
      row.shipmentId !== existing.shipmentId)) throw new Error(`Conflicting entries for ${row.id}.`);
    unique.set(row.id, row);
  }
  const rows = [...unique.values()];
  const debits = rows.filter(row => row.reverses === undefined);
  if (debits.length !== 1) throw new Error("Select exactly one shortage debit and its linked reversals.");
  const debit = debits[0];
  const charged = parsePositiveMinorUnits(debit.minor, "Debit");
  let reversed = BigInt(0);
  for (const row of rows) {
    if (row === debit) continue;
    if (row.reverses !== debit.id || row.shipmentId !== debit.shipmentId) {
      throw new Error(`Reversal ${row.id} does not match the selected debit.`);
    }
    reversed = addMinorUnits(reversed, parsePositiveMinorUnits(row.minor, "Reversal"));
  }
  if (reversed > charged) throw new Error("Reversals exceed the original deduction.");
  return { debit, reversed, open: charged - reversed, duplicates: entries.length - rows.length };
}

export function verifyShipment(shipment: Shipment) {
  const { order, invoiceUnits, cartons, carrierCartons, signedUnits, reportedUnits, entries, baselineDeposit } = shipment;
  if (!shipment.shipmentId.trim()) throw new Error("Select a shipment identifier.");
  if (!count(invoiceUnits, "invoice") || !count(order.count, "order")) throw new Error("Order and invoice units must be positive.");
  const price = parsePositiveMinorUnits(shipment.unitPriceMinor, "Unit price");
  const ordered = order.unitsPerCase === null ? null : count(order.count * count(order.unitsPerCase, "case size"), "order");
  const packed = count(cartons.reduce((sum, box) => sum + count(box.units, "carton"), 0), "packing list");
  count(carrierCartons, "carrier cartons");
  if (signedUnits !== null) count(signedUnits, "signed receipt");
  if (reportedUnits !== null) count(reportedUnits, "receiving report");
  const settlement = entries.length ? reconcile(entries) : null;
  if (!settlement && (reportedUnits !== null || signedUnits !== null || baselineDeposit)) {
    throw new Error("Select a shortage debit for settlement evidence.");
  }
  if (baselineDeposit && (!baselineDeposit.reference.trim() || !entries.some(row =>
    row.id === baselineDeposit.reversalId && row.reverses && row.minor === baselineDeposit.minor))) {
    throw new Error("Deposit must match a linked reversal and amount.");
  }
  const facts = {
    packed, ordered,
    openMinor: settlement?.open.toString() ?? "0",
    reversedMinor: settlement?.reversed.toString() ?? "0",
    debitMinor: settlement?.debit.minor ?? "0",
    duplicates: settlement?.duplicates ?? 0,
  };
  function result<T extends string>(decision: T) {
    return { ...facts, decision };
  }

  if (settlement && settlement.debit.shipmentId !== shipment.shipmentId) return result("AMBIGUOUS_LINK");
  if (settlement?.open === BigInt(0)) {
    return result(baselineDeposit?.minor === settlement.debit.minor ? "CASH_VERIFIED_BASELINE" : "REVERSED_NOT_CASH_VERIFIED");
  }
  if (ordered === null || ordered !== invoiceUnits) return result("REVIEW_UNIT_MAPPING");
  if (cartons.some(box => !box.id.trim()) || new Set(cartons.map(box => box.id)).size !== cartons.length) {
    return result("REVIEW_DUPLICATE_ID");
  }
  if (carrierCartons !== cartons.length || !cartons.length) return result("INSUFFICIENT_EVIDENCE");
  if (!settlement) return result(packed === invoiceUnits ? "PACK_RECORD_COMPLETE" : "REVIEW_SHORT_SHIP");
  if (packed < invoiceUnits && packed === reportedUnits && (signedUnits === null || signedUnits === packed)
    && BigInt(invoiceUnits - packed) * price === settlement.open) return result("REVIEW_VALID_DEDUCTION");
  if (signedUnits !== invoiceUnits || packed !== invoiceUnits || settlement.open > BigInt(invoiceUnits) * price) {
    return result("INSUFFICIENT_EVIDENCE");
  }
  return result(settlement.reversed > BigInt(0) ? "REVIEW_RESIDUAL" : "REVIEW_DISPUTE");
}

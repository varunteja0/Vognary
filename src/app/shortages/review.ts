import "server-only";
import { formatExactMinorUnits } from "@/components/ui/money-value";
import { verifyShipment, type Shipment } from "@/lib/supplier/verify";

const decisions = {
  PACK_RECORD_COMPLETE: ["Packing list matches", "The order, packing list and invoice agree. The carrier counted cartons, not their contents.", "Keep the manifest. Wait for the buyer’s item count."],
  REVIEW_SHORT_SHIP: ["Packing count differs", "The warehouse count differs from the invoice. No buyer receipt has been recorded.", "Recount before handoff. Ask finance to correct the invoice if needed."],
  REVIEW_DUPLICATE_ID: ["Carton ID repeated", "The manifest cannot establish a distinct identity for each carton.", "Check the physical labels against the manifest before handoff."],
  REVIEW_UNIT_MAPPING: ["Check the pack size", "The purchase order cannot be reconciled to the invoiced units.", "Confirm the order quantity and units per case before comparing."],
  INSUFFICIENT_EVIDENCE: ["More evidence needed", "A carton count alone cannot prove how many items arrived. The records do not establish who is responsible.", "Request the buyer’s item-level receiving record."],
  REVIEW_DISPUTE: ["Receipt contradicts debit", "The buyer signed for the invoiced quantity, but a shortage debit is still open.", "Check the signed receipt and current dispute terms with finance."],
  REVIEW_VALID_DEDUCTION: ["Short shipment confirmed", "The warehouse and buyer counts agree. The short quantity at the invoice rate matches the debit.", "Reconcile the short shipment with finance rather than filing a dispute."],
  REVERSED_NOT_CASH_VERIFIED: ["Reversed, cash unverified", "The reversal offsets the full debit. A remittance is not proof of a bank deposit.", "Match the reversal to a deposit. Do not dispute it again."],
  REVIEW_RESIDUAL: ["Partial reversal", "The signed receipt supports the full quantity. Part of the debit has already been reversed.", "Review only the outstanding balance with finance."],
  AMBIGUOUS_LINK: ["Shipment link missing", "The debit does not identify this shipment uniquely. Its balance is not attributable to these goods.", "Obtain the shipment reference before relying on the receipt."],
  CASH_VERIFIED_BASELINE: ["Prior recovery verified", "The reversal matches a deposit from a case already filed by the supplier’s team.", "Record as prior recovery. Attribute no new value to Vognary."],
} as const;

export const inr = (minor: string) => formatExactMinorUnits(minor, "INR");

export function buildReview(shipment: Shipment) {
  const result = verifyShipment(shipment);
  const [title, reason, action] = decisions[result.decision];
  const { id, order, invoiceUnits, unitPriceMinor, reportedUnits, signedUnits, carrierCartons, entries, baselineDeposit } = shipment;
  const stage = entries.length ? "Settlement" : "Dispatch";
  const rows = [
    ["Purchase order", `PO-${id}`, `${order.count} cases × ${order.unitsPerCase ?? "unknown"} units`],
    ["Invoice", `INV-${id}`, `${invoiceUnits} units × ${inr(unitPriceMinor)}`],
    ["Packing list", shipment.shipmentId, `${result.packed} units · ${new Set(shipment.cartons.map(box => box.id)).size} distinct labels`],
    ["Carrier handoff", `POD-${id}`, `${carrierCartons} cartons`],
  ];
  if (entries.length) {
    rows.push(
      ["Buyer report", `GRN-${id}`, reportedUnits === null ? "Missing" : `${reportedUnits} units`],
      ["Signed item receipt", signedUnits === null ? "—" : `ACK-${id}`, signedUnits === null ? "Not supplied" : `${signedUnits} units`],
    );
    for (const entry of new Map(entries.map(row => [row.id, row])).values()) {
      rows.push([entry.reverses ? "Reversal" : "Shortage debit", entry.id, inr(entry.minor)]);
    }
    if (baselineDeposit) rows.push(["Prior deposit", baselineDeposit.reference, inr(baselineDeposit.minor)]);
  }
  return {
    id, stage, title, reason, action, rows,
    duplicate: result.duplicates > 0,
    debit: inr(result.debitMinor), reversed: inr(result.reversedMinor), open: inr(result.openMinor),
    manifest: shipment.cartons.map(box => `${box.id}: ${box.units}`).join(" · "),
  };
}

export type Review = ReturnType<typeof buildReview>;

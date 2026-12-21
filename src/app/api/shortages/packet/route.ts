import { buildReview } from "@/app/shortages/review";
import { packetExample } from "@/lib/supplier/examples";

export function GET(request: Request) {
  if (process.env.VOGNARY_SUPPLIER_PREVIEW !== "1") return new Response(null, { status: 404 });
  const params = new URL(request.url).searchParams;
  const choice = params.get("choice");
  const key = params.get("case") ?? "";
  const shipment = packetExample(key);
  if (params.size !== 2 || !shipment || (choice !== "accept" && choice !== "refer")) {
    return Response.json({ error: "Choose one example and a review action." }, { status: 400 });
  }
  const review = buildReview(shipment);
  const text = [
    `Vognary / Synthetic ${review.stage} review / ${review.id}`,
    "Training example only. No claim filed, payment made or recovery attributed.",
    "", review.title, review.reason,
    "", ...review.rows.map(row => row.join(" | ")),
    `Manifest (units): ${review.manifest}`,
    ...(review.duplicate ? ["Duplicate report entry counted once."] : []),
    ...(shipment.entries.length ? [`Open deduction: ${review.open} (not a confirmed debt)`] : []),
    "", `Suggested next step: ${review.action}`,
    `Reviewer choice: ${choice === "accept" ? "Use suggested step" : "Second review required"}`,
  ].join("\n");
  return new Response(text, { headers: {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Disposition": `attachment; filename="Vognary-${key}-synthetic.txt"`,
    "Cache-Control": "no-store",
  } });
}

import type { CutCategory } from "./leak-check";

// Display helpers kept apart from the engine so screens that only show amounts do not ship it.

const ZERO = BigInt(0);
const HUNDRED = BigInt(100);

/** One spelling per buyer, so "Fixture Mart Pvt. Ltd" and "FIXTURE MART PVT LTD" share terms. */
export const buyerKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

/** "2%" or "1.25%" from basis points. */
export function formatPercent(basisPoints: number): string {
  return `${(basisPoints / 100).toFixed(2).replace(/\.?0+$/, "")}%`;
}

/** ₹ with Indian digit grouping, from exact paise. */
export function formatRupees(paise: bigint): string {
  const negative = paise < ZERO;
  const abs = negative ? -paise : paise;
  const rupees = new Intl.NumberFormat("en-IN").format(abs / HUNDRED);
  const rest = abs % HUNDRED;
  return `${negative ? "−" : ""}₹${rupees}${rest === ZERO ? "" : `.${rest.toString().padStart(2, "0")}`}`;
}

/** "12 Nov 2026" from an ISO calendar day. */
export function formatDay(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][month - 1]} ${year}`;
}

export const CATEGORY_WORDS: Record<CutCategory, string> = {
  tax: "Tax withheld",
  penalty: "Penalty",
  shortage: "Shortage",
  damage: "Damage",
  return: "Return",
  price: "Price difference",
  promotion: "Promotion or scheme",
  other: "Cut with unclear reason",
};

/**
 * JSON that keeps exact paise. A bigint travels as {"$p":"<digits>"} and only an object
 * with that single key is turned back into a bigint, so invoice text like "123n" stays text.
 */
export function encodeWire(value: unknown): string {
  return JSON.stringify(value, (_key, item) => (typeof item === "bigint" ? { $p: item.toString() } : item));
}

const PAISE = /^-?\d{1,19}$/;

export function reviveWire(_key: string, item: unknown): unknown {
  if (item && typeof item === "object" && !Array.isArray(item)) {
    const keys = Object.keys(item);
    const raw = (item as { $p?: unknown }).$p;
    if (keys.length === 1 && typeof raw === "string" && PAISE.test(raw)) return BigInt(raw);
  }
  return item;
}

export function decodeWire<T = unknown>(text: string): T {
  return JSON.parse(text, reviveWire) as T;
}

/** Recursive type for values after a wire round-trip. */
export type Wire<T> = T extends bigint ? bigint : T extends readonly (infer U)[] ? Wire<U>[] : T extends object ? { [K in keyof T]: Wire<T[K]> } : T;

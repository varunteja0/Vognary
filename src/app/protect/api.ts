import { decodeWire, encodeWire } from "@/lib/supplier/wire";
import type { SupplierWorkspace } from "@/lib/supplier/workspace-types";

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code: string | null) {
    super(message);
    this.name = "ApiError";
  }
}

type Body = FormData | Record<string, unknown> | undefined;

/** Calls a supplier route. Rupee amounts travel as exact paise in both directions. */
export async function callSupplier<T>(workspaceId: string, method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: Body): Promise<T> {
  const headers: Record<string, string> = { "X-Vognary-Workspace": workspaceId };
  let payload: BodyInit | undefined;
  if (body instanceof FormData) payload = body;
  else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = encodeWire(body);
  }
  let response: Response;
  try {
    response = await fetch(path, { method, headers, body: payload, credentials: "same-origin", cache: "no-store" });
  } catch {
    throw new ApiError("", 0, "offline");
  }
  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? decodeWire(text) : null;
  } catch {
    data = null;
  }
  if (!response.ok) {
    const record = (typeof data === "object" && data !== null ? data : {}) as { error?: unknown; code?: unknown };
    throw new ApiError(typeof record.error === "string" ? record.error : "", response.status, typeof record.code === "string" ? record.code : null);
  }
  return data as T;
}

/** Reads "1,50,000", "150000" or "1500.50" as exact paise. Null when it is not a plain rupee amount. */
export function parseRupees(text: string): bigint | null {
  const clean = text.replace(/[₹,\s]/g, "");
  const match = /^(\d{1,13})(?:\.(\d{1,2}))?$/.exec(clean);
  if (!match) return null;
  return BigInt(match[1]) * BigInt(100) + BigInt((match[2] ?? "").padEnd(2, "0"));
}

export type SourceResult = { result: { status: "saved" | "restored" | "exists"; sourceId: string }; workspace: SupplierWorkspace };

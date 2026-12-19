import { createHash } from "node:crypto";
import type { IReceivedEventPayload } from "../interfaces/IReceivedEventPayload.ts";

/**
 * SHA-256 of a delivered event's content in a canonical form (object keys
 * sorted), so the same event delivered again hashes the same.
 *
 * @param payload - The content of the event as its producer delivered it.
 * @returns The hash as lowercase hex.
 */
export function contentHashOf(payload: IReceivedEventPayload): string {
  return createHash("sha256").update(canonical(payload)).digest("hex");
}

/** JSON with the keys of every object sorted. */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map((item) => canonical(item)).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value).toSorted(([left], [right]) => (left < right ? -1 : 1));
    return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonical(item)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

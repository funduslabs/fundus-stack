import { createHash } from "node:crypto";

/**
 * Computes the strong `ETag` of a resource: a hash of its representation
 * with object keys in sorted order, so the same resource always has the same
 * tag. Pass the resource object (`data`), not the whole document.
 *
 * @param resource - The resource object to hash.
 * @returns The quoted strong `ETag` value.
 */
export function computeEtag(resource: unknown): string {
  const hash = createHash("sha256").update(stableStringify(resource)).digest("base64url");
  return `"${hash}"`;
}

/** JSON with object keys sorted, so equal values serialise equally. */
function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value)
      .filter(([, item]) => item !== undefined)
      .toSorted(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0));
    return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${stableStringify(item)}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

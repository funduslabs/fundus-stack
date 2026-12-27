/**
 * Encodes the sort values of a resource (last value: its id) as an opaque
 * cursor for `page[after]` and `page[before]`.
 *
 * @param values - The values of the sort fields of the resource, then its id.
 * @returns The cursor as URL-safe text.
 */
export function encodeCursor(values: readonly unknown[]): string {
  return Buffer.from(JSON.stringify(values), "utf8").toString("base64url");
}

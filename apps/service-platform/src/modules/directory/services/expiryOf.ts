/**
 * The expiry a document sets: a date, `null` for never, or `undefined`
 * when it sets none; `"passed"` for a time that is not in the future.
 *
 * @param value - The `expiresAt` attribute of the document: an ISO 8601 time, `null` or absent.
 * @returns The expiry, `null`, `undefined` or `"passed"`.
 */
export function expiryOf(value: string | null | undefined): Date | null | undefined | "passed" {
  if (value === undefined || value === null) return value;
  const expiresAt = new Date(value);
  return expiresAt.getTime() <= Date.now() ? "passed" : expiresAt;
}

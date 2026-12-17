/**
 * A random idempotency key; `crypto.getRandomValues` exists on any origin,
 * `randomUUID` only on secure ones.
 *
 * @returns 32 hexadecimal digits.
 */
export function createIdempotencyKey(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

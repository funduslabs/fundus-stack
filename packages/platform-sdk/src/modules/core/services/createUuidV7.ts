/** Largest timestamp of a UUIDv7: 48 bits of milliseconds. */
const MAX_TIME = 281_474_976_710_655;

/**
 * Creates a UUIDv7 (RFC 9562), the id of every resource (§ 8.7 (1) of the
 * HTTP API rules). Ids of different milliseconds sort lexicographically by
 * creation time; within one millisecond their order is random. A time
 * outside the 48 bits of a UUIDv7 is clamped to them and a fraction of a
 * millisecond is cut off, so every number gives an id.
 *
 * @param now - The creation time in milliseconds.
 * @returns The UUID in lowercase with hyphens.
 */
export function createUuidV7(now: number = Date.now()): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  let rest = Math.min(Math.max(Math.trunc(now) || 0, 0), MAX_TIME);
  for (let i = 5; i >= 0; i--) {
    bytes[i] = rest % 256;
    rest = Math.floor(rest / 256);
  }
  bytes[6] = 0x70 | ((bytes[6] ?? 0) & 0x0f);
  bytes[8] = 0x80 | ((bytes[8] ?? 0) & 0x3f);
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

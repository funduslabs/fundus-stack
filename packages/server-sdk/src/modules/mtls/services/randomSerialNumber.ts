import { randomBytes } from "node:crypto";

/**
 * A serial number for a new certificate: 16 random bytes as hex, positive
 * (the first bit is cleared), as RFC 5280 asks.
 *
 * @returns The serial number.
 */
export function randomSerialNumber(): string {
  const bytes = randomBytes(16);
  bytes[0] = (bytes[0] ?? 0) & 0x7f;
  return bytes.toString("hex");
}

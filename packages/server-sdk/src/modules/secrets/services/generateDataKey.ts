import { randomBytes } from "node:crypto";

/**
 * Creates a new data key for a key ring: 32 random bytes, base64, the
 * same as `openssl rand -base64 32`.
 *
 * @returns The new key as base64 text of 32 random bytes.
 */
export function generateDataKey(): string {
  return randomBytes(32).toString("base64");
}

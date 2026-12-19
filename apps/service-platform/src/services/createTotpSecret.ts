import { randomBytes } from "node:crypto";
import { encodeBase32 } from "./encodeBase32.ts";

/**
 * Creates the secret of a new authenticator app (RFC 6238): 20 random
 * bytes, base32 as authenticator apps expect it.
 *
 * @returns The secret in base32.
 */
export function createTotpSecret(): string {
  return encodeBase32(randomBytes(20));
}

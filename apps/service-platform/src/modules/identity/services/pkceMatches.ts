import { createHash, timingSafeEqual } from "node:crypto";
import type { IPkceMatchesArgs } from "../interfaces/IPkceMatchesArgs.ts";

/**
 * Whether a `code_verifier` matches the S256 `code_challenge` (RFC 7636
 * §4.6): `BASE64URL(SHA-256(verifier))`, compared in constant time.
 */
export function pkceMatches(input: IPkceMatchesArgs): boolean {
  const computed = Buffer.from(createHash("sha256").update(input.verifier, "ascii").digest("base64url"));
  const expected = Buffer.from(input.challenge);
  return computed.length === expected.length && timingSafeEqual(computed, expected);
}

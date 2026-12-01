import { createHash } from "node:crypto";

/**
 * The S256 `code_challenge` of a PKCE `code_verifier` (RFC 7636 §4.2).
 */
export function pkceChallengeOf(verifier: string): string {
  return createHash("sha256").update(verifier, "ascii").digest("base64url");
}

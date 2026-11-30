import { randomBytes } from "node:crypto";

/**
 * A new PKCE `code_verifier`: 32 random bytes, base64url (43 characters).
 */
export function createPkceVerifier(): string {
  return randomBytes(32).toString("base64url");
}

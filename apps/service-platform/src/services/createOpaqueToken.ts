import { randomBytes } from "node:crypto";

/** Bytes of randomness in an opaque token. */
const TOKEN_BYTES = 32;

/**
 * Creates an opaque, unguessable token (session tokens, invitation tokens,
 * interaction secrets): 32 random bytes, base64url. Only its hash
 * (`hashToken`) is stored.
 *
 * @returns The token, base64url without padding.
 */
export function createOpaqueToken(): string {
  return randomBytes(TOKEN_BYTES).toString("base64url");
}

import { createHash } from "node:crypto";

/**
 * Hashes a high-entropy secret (an opaque token or a recovery code) for
 * storage and lookup: SHA-256, base64url. Low-entropy codes use `hashCode`.
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("base64url");
}

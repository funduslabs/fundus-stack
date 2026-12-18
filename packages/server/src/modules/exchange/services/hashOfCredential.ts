import { createHash } from "node:crypto";

/** The hash a session ID or opaque token is stored and cached under: SHA-256, base64url. */
export function hashOfCredential(credential: string): string {
  return createHash("sha256").update(credential, "utf8").digest("base64url");
}

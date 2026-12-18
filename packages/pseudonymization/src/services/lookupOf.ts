import { createHmac } from "node:crypto";
import { deriveKey } from "./deriveKey.ts";
import { lengthPrefixed } from "./lengthPrefixed.ts";

/**
 * The blind index of a user id: HMAC-SHA-256 under the lookup key derived
 * from one tenant key version, base64url (ADR 0013 §1.2).
 */
export function lookupOf(tenantKey: Uint8Array, tenantId: string, userId: string): string {
  return createHmac("sha256", deriveKey(tenantKey, ["lookup"]))
    .update(lengthPrefixed([tenantId, userId]))
    .digest("base64url");
}

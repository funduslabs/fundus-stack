import { createHmac } from "node:crypto";
import { deriveKey } from "./deriveKey.ts";
import { lengthPrefixed } from "./lengthPrefixed.ts";

/**
 * The blind index of a user id: HMAC-SHA-256 under the lookup key derived
 * from one tenant key version, base64url.
 *
 * @param tenantKey - The tenant key of one key version.
 * @param tenantId - The tenant of the user.
 * @param userId - The user id to index.
 * @returns The `lookup` value.
 */
export function lookupOf(tenantKey: Uint8Array, tenantId: string, userId: string): string {
  return createHmac("sha256", deriveKey(tenantKey, ["lookup"]))
    .update(lengthPrefixed([tenantId, userId]))
    .digest("base64url");
}

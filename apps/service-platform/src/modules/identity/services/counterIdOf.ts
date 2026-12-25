import { createHmac } from "node:crypto";
import { useCounterHashKey } from "../clients/useCounterHashKey.ts";

/**
 * What the sign-ins and codes of an address are counted under in Valkey: a
 * keyed hash instead of the address and the client network, because nothing
 * needs them back. Without the key nobody can try addresses against it.
 *
 * @param parts - The address, lower case, and the client network where it counts.
 * @returns The HMAC-SHA-256, base64url.
 */
export function counterIdOf(...parts: readonly string[]): string {
  return createHmac("sha256", useCounterHashKey()).update(parts.join("\n")).digest("base64url");
}

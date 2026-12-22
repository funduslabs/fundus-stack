import { createHmac } from "node:crypto";
import type { IValueHmacArgs } from "../interfaces/IValueHmacArgs.ts";

/**
 * The HMAC of a value that events carry instead of it. It covers the id of
 * the secret too, so it tells whether this secret changed, but not whether
 * two secrets are the same.
 *
 * @param input - The key of the tenant, the secret and its value.
 * @returns The HMAC-SHA-256, base64url encoded.
 */
export function valueHmacOf(input: IValueHmacArgs): string {
  return createHmac("sha256", Buffer.from(input.key, "base64"))
    .update(`${input.secretId}\n${input.plaintext}`)
    .digest("base64url");
}

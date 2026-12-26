import { createHash, createHmac } from "node:crypto";
import type { IRequestFields } from "../interfaces/IRequestFields.ts";

/**
 * Hashes method, path, query and body of the request, so a second request
 * with the same `Idempotency-Key` can be recognised as the same request.
 *
 * @param fields - The request, its URL and its body.
 * @param key - A secret key: the fingerprint is then an HMAC, which says nothing about a secret in the body.
 * @returns The hash, base64url encoded.
 */
export function fingerprintRequest(
  fields: Pick<IRequestFields, "request" | "url"> & { readonly body: string },
  key?: string,
): string {
  return (key === undefined ? createHash("sha256") : createHmac("sha256", key))
    .update(`${fields.request.method} ${fields.url.pathname}${fields.url.search}\n${fields.body}`)
    .digest("base64url");
}

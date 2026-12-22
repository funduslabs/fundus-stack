import { createHash, createHmac } from "node:crypto";
import type { IRequestFields } from "../interfaces/IRequestFields.ts";

/**
 * Hashes method, path, query and body of the request, so a second request
 * with the same `Idempotency-Key` can be recognised as the same request.
 * Reads a copy of the body; the handler still reads the original.
 *
 * @param fields - The request and its URL.
 * @param key - A secret key: the fingerprint is then an HMAC, which says nothing about a secret in the body.
 * @returns The hash, base64url encoded.
 */
export async function fingerprintRequest(
  fields: Pick<IRequestFields, "request" | "url">,
  key?: string,
): Promise<string> {
  const body = await fields.request.clone().text();
  return (key === undefined ? createHash("sha256") : createHmac("sha256", key))
    .update(`${fields.request.method} ${fields.url.pathname}${fields.url.search}\n${body}`)
    .digest("base64url");
}

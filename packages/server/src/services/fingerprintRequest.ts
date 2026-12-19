import { createHash } from "node:crypto";
import type { IRequestFields } from "../interfaces/IRequestFields.ts";

/**
 * Hashes method, path, query and body of the request, so a second request
 * with the same `Idempotency-Key` can be recognised as the same request.
 * Reads a copy of the body; the handler still reads the original.
 *
 * @param fields - The request and its URL.
 * @returns The hash as a hexadecimal string.
 */
export async function fingerprintRequest(fields: Pick<IRequestFields, "request" | "url">): Promise<string> {
  const body = await fields.request.clone().text();
  return createHash("sha256")
    .update(`${fields.request.method} ${fields.url.pathname}${fields.url.search}\n${body}`)
    .digest("base64url");
}

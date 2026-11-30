import { createHash } from "node:crypto";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";

/**
 * Hashes method, path, query and body of the request, so a second request
 * with the same `Idempotency-Key` can be recognised as the same request.
 * Reads a copy of the body; the dispatcher still reads the original.
 */
export async function fingerprintRequest(context: ServerRequestContext): Promise<string> {
  const body = await context.request.clone().text();
  return createHash("sha256")
    .update(`${context.request.method} ${context.url.pathname}${context.url.search}\n${body}`)
    .digest("base64url");
}

import type { JsonResponseInput } from "../interfaces/JsonResponseInput.ts";

/**
 * Creates a response with a JSON body and its media type.
 */
export function createJsonResponse(input: JsonResponseInput): Response {
  const headers = new Headers(input.headers);
  headers.set("content-type", input.contentType);
  return new Response(JSON.stringify(input.body), { status: input.status, headers });
}

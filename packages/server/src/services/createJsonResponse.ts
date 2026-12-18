import type { ICreateJsonResponseArgs } from "../interfaces/ICreateJsonResponseArgs.ts";

/**
 * Creates a response with a JSON body and its media type.
 */
export function createJsonResponse(input: ICreateJsonResponseArgs): Response {
  const headers = new Headers(input.headers);
  headers.set("content-type", input.contentType);
  return new Response(JSON.stringify(input.body), { status: input.status, headers });
}

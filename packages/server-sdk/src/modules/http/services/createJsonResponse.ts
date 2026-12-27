import type { ICreateJsonResponseArgs } from "../interfaces/ICreateJsonResponseArgs.ts";

/**
 * Creates a response with a JSON body and its media type.
 *
 * @param input - The body, the status, the media type and the headers of the response.
 * @returns The response with the body serialized as JSON and the `Content-Type` of the media type.
 */
export function createJsonResponse(input: ICreateJsonResponseArgs): Response {
  const headers = new Headers(input.headers);
  headers.set("content-type", input.contentType);
  return new Response(JSON.stringify(input.body), { status: input.status, headers });
}

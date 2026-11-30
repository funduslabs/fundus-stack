import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";
import { createJsonResponse } from "../createJsonResponse.ts";

/**
 * `GET /version`: name and version of the running build and the API
 * versions it serves.
 */
export async function handleVersion(context: ServerRequestContext): Promise<Response> {
  return createJsonResponse({
    status: 200,
    body: context.build,
    contentType: "application/json",
    headers: { "cache-control": "no-store" },
  });
}

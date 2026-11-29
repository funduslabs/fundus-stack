import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { createJsonResponse } from "../createJsonResponse.ts";

/**
 * `GET /version`: name and version of the running build and the API
 * versions it serves.
 */
export async function handleVersion(context: RequestContext): Promise<Response> {
  return createJsonResponse({
    status: 200,
    body: context.build,
    contentType: "application/json",
    headers: { "cache-control": "no-store" },
  });
}

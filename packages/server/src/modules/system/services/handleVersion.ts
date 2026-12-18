import type { ServerApplication } from "../../../interfaces/ServerApplication.ts";
import { createJsonResponse } from "../../../services/createJsonResponse.ts";

/**
 * `GET /version`: name and version of the running build and the API
 * versions it serves.
 */
export async function handleVersion(context: Pick<ServerApplication, "build">): Promise<Response> {
  return createJsonResponse({
    status: 200,
    body: context.build,
    contentType: "application/json",
    headers: { "cache-control": "no-store" },
  });
}

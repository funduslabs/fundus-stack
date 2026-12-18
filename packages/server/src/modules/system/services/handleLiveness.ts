import { createJsonResponse } from "../../../services/createJsonResponse.ts";
import { healthMediaType } from "../constants/healthMediaType.ts";

/**
 * `GET /health/live`: the process runs and answers requests. Checks no
 * dependency, so a slow database never restarts the container.
 */
export async function handleLiveness(): Promise<Response> {
  return createJsonResponse({
    status: 200,
    body: { status: "pass" },
    contentType: healthMediaType,
    headers: { "cache-control": "no-store" },
  });
}

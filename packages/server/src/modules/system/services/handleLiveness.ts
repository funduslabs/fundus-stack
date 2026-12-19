import { createSystemResponse } from "./createSystemResponse.ts";

/**
 * `GET /api/<slug>/v<N>/health/live`: the process runs and answers
 * requests, as the JSON:API resource `health-checks` `live` with the
 * status `pass`. Checks no dependency, so a slow database never restarts
 * the container.
 *
 * @returns The `200` response with the liveness document.
 */
export async function handleLiveness(): Promise<Response> {
  return createSystemResponse({
    status: 200,
    body: { data: { type: "health-checks", id: "live", attributes: { status: "pass" } } },
  });
}

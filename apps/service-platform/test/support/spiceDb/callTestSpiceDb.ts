import type { ISpiceDbEndpoint } from "@fundusstack/testing-sdk/environment";
import type { TestSpiceDbRequest } from "./interfaces/TestSpiceDbRequest.ts";

/**
 * Calls the HTTP API of the test SpiceDB and returns the parsed answer.
 * Only for the database tests (`test/database/`): the service tests touch no data store.
 */
export async function callTestSpiceDb(
  endpoint: ISpiceDbEndpoint,
  request: TestSpiceDbRequest,
): Promise<Record<string, unknown>> {
  const response = await fetch(new URL(request.path, endpoint.url), {
    method: "POST",
    headers: { authorization: `Bearer ${endpoint.presharedKey}`, "content-type": "application/json" },
    body: JSON.stringify(request.body),
  });
  const body = (await response.json()) as Record<string, unknown>;
  if (response.status !== 200)
    throw new Error(`SpiceDB ${request.path}: ${response.status} ${JSON.stringify(body)}`);
  return body;
}

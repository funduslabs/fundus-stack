import { recordApiCall } from "../../coverage/recordApiCall.ts";
import type { HttpExchange } from "../interfaces/HttpExchange.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { ScenarioRequestInput } from "../interfaces/ScenarioRequestInput.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";
import { testBaseHost } from "../testBaseHost.ts";
import { interpolate } from "./interpolate.ts";
import { sendHttpRequest } from "./sendHttpRequest.ts";

/** Content type of a body when the scenario set none. */
const DEFAULT_CONTENT_TYPE = "application/vnd.api+json";

/**
 * Sends the request of a `When` step to the service: to the tenant's host
 * (or the base host), with the principal's headers and the pending headers
 * and body. Records the exchange in the world and the call for the API
 * coverage gate, and clears the pending request.
 */
export async function sendScenarioRequest(
  world: PlatformWorld,
  input: ScenarioRequestInput,
): Promise<HttpExchange> {
  const host = input.tenant === undefined ? testBaseHost : requireTenant(world, input.tenant).host;
  const principalHeaders =
    input.principal === undefined ? {} : requirePrincipal(world, input.principal).headers;
  const { headers: pendingHeaders, body: pendingBody } = world.pendingRequest;
  const body = pendingBody === undefined ? undefined : interpolate(pendingBody, world.values);
  const headers = {
    ...(body === undefined ? {} : { "content-type": DEFAULT_CONTENT_TYPE }),
    ...principalHeaders,
    ...pendingHeaders,
  };
  const request = {
    method: input.method,
    host,
    path: interpolate(input.path, world.values),
    headers,
    ...(body === undefined ? {} : { body }),
  };
  const response = await sendHttpRequest({ port: world.environment.service.port, ...request });
  const operation = recordApiCall({ method: request.method, path: request.path, status: response.status });
  const exchange: HttpExchange = { request, response, ...(operation === undefined ? {} : { operation }) };
  world.exchanges.push(exchange);
  world.pendingRequest = { headers: {} };
  return exchange;
}

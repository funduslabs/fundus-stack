import { interpolate } from "@fundusstack/testing-sdk/steps";
import type { IHttpExchange } from "@fundusstack/testing-sdk/steps";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { ScenarioRequestInput } from "../interfaces/ScenarioRequestInput.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";
import { testBaseHost } from "../testBaseHost.ts";
import { sendClientRequest } from "./sendClientRequest.ts";

/** Content type of a body when the scenario set none. */
const DEFAULT_CONTENT_TYPE = "application/vnd.api+json";

/**
 * Sends the request of a `When` step to the service: to the tenant's host
 * (or the operator address, or a `Host` the scenario set), from the principal's
 * client (or the scenario's own, "I") with its cookies, and with the
 * pending headers and body; from another client address when the input
 * names one. Records the exchange in the world and clears
 * the pending request.
 */
export async function sendScenarioRequest(
  world: PlatformWorld,
  input: ScenarioRequestInput,
): Promise<IHttpExchange> {
  const principal = input.principal === undefined ? undefined : requirePrincipal(world, input.principal);
  const { body: pendingBody } = world.pendingRequest;
  const pendingHeaders = Object.fromEntries(
    Object.entries(world.pendingRequest.headers).map(([name, value]) => [
      name,
      interpolate(value, world.values),
    ]),
  );
  const { host: pendingHost, ...otherPendingHeaders } = pendingHeaders;
  const host =
    pendingHost ?? (input.tenant === undefined ? testBaseHost : requireTenant(world, input.tenant).host);
  const body = pendingBody === undefined ? undefined : interpolate(pendingBody, world.values);
  const headers = {
    ...(body === undefined ? {} : { "content-type": DEFAULT_CONTENT_TYPE }),
    ...principal?.headers,
    ...otherPendingHeaders,
  };
  const client = principal?.client ?? world.client;
  const exchange = await sendClientRequest({
    ...(world.pendingRequest.hasNoOrigin === true ? { hasNoOrigin: true } : {}),
    port: world.servicePort ?? world.environment.service.port,
    ...(world.servicePort === undefined || world.serviceTls === undefined ? {} : { tls: world.serviceTls }),
    client: input.clientAddress === undefined ? client : { ...client, clientAddress: input.clientAddress },
    request: {
      method: input.method,
      host,
      path: interpolate(input.path, world.values),
      headers,
      ...(body === undefined ? {} : { body }),
    },
  });
  world.exchanges.push(exchange);
  world.pendingRequest = { headers: {} };
  return exchange;
}

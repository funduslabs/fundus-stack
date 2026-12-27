import { interpolate } from "@fundusstack/testing-sdk/steps";
import { cookieHeaderOf } from "../http/cookieHeaderOf.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { ProxiedStream } from "../interfaces/ProxiedStream.ts";
import type { ProxiedStreamOpening } from "../interfaces/ProxiedStreamOpening.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";
import { readProxiedStream } from "./readProxiedStream.ts";

/**
 * Reads a streamed answer of a product through the proxy as a principal of
 * the scenario (cookies, address and bearer like every request of it), and
 * records the exchange and the stream in the world. It sends the pending
 * headers and body, `{name}` interpolated, and clears them.
 */
export async function readScenarioStream(
  world: PlatformWorld,
  input: ProxiedStreamOpening,
): Promise<ProxiedStream> {
  const principal = requirePrincipal(world, input.principal);
  const host = requireTenant(world, input.tenant).host;
  const cookie = cookieHeaderOf(principal.client, host);
  const pending = world.pendingRequest;
  const pendingHeaders = Object.fromEntries(
    Object.entries(pending.headers).map(([name, value]) => [name, interpolate(value, world.values)]),
  );
  const body = pending.body === undefined ? undefined : interpolate(pending.body, world.values);
  const request = {
    method: input.method ?? "GET",
    host,
    path: interpolate(input.path, world.values),
    headers: {
      accept: "text/event-stream",
      "x-forwarded-for": principal.client.clientAddress,
      ...(cookie === undefined ? {} : { cookie }),
      ...principal.headers,
      ...pendingHeaders,
    },
    ...(body === undefined ? {} : { body }),
  };
  world.pendingRequest = { headers: {} };
  const stream = await readProxiedStream({
    port: world.environment.service.port,
    request,
    ...(input.closeAfterEvents === undefined ? {} : { closeAfterEvents: input.closeAfterEvents }),
    ...(input.closeAfterMs === undefined ? {} : { closeAfterMs: input.closeAfterMs }),
  });
  if (stream.response !== undefined) world.exchanges.push({ request, response: stream.response });
  world.lastStream = stream;
  return stream;
}

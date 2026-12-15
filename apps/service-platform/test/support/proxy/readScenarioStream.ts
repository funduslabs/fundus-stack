import { interpolate } from "@fundusstack/testing";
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
 * records the exchange and the stream in the world.
 */
export async function readScenarioStream(
  world: PlatformWorld,
  input: ProxiedStreamOpening,
): Promise<ProxiedStream> {
  const principal = requirePrincipal(world, input.principal);
  const host = requireTenant(world, input.tenant).host;
  const cookie = cookieHeaderOf(principal.client, host);
  const request = {
    method: "GET",
    host,
    path: interpolate(input.path, world.values),
    headers: {
      accept: "text/event-stream",
      "x-forwarded-for": principal.client.clientAddress,
      ...(cookie === undefined ? {} : { cookie }),
      ...principal.headers,
    },
  };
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

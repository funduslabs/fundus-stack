import { recordApiCall } from "../../coverage/recordApiCall.ts";
import { cookieHeaderOf } from "../http/cookieHeaderOf.ts";
import { interpolate } from "../http/interpolate.ts";
import type { EventStream } from "../interfaces/EventStream.ts";
import type { EventStreamOpening } from "../interfaces/EventStreamOpening.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";
import { connectEventStream } from "./connectEventStream.ts";

/**
 * Opens an event stream as a principal of the scenario (cookies, address
 * and bearer like every request of it), records the call for the coverage
 * gate and the exchange in the world, and keeps the stream under the
 * principal's alias until the scenario ends.
 */
export async function openScenarioEventStream(
  world: PlatformWorld,
  input: EventStreamOpening,
): Promise<EventStream> {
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
  const stream = await connectEventStream({ port: world.environment.service.port, request });
  const operation = recordApiCall({ method: "GET", path: request.path, status: stream.response.status });
  world.exchanges.push({
    request,
    response: stream.response,
    ...(operation === undefined ? {} : { operation }),
  });
  world.eventStreams.get(input.principal)?.close();
  world.eventStreams.set(input.principal, stream);
  return stream;
}

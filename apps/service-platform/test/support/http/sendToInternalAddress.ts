import { type IHttpExchange, interpolate } from "@fundusstack/testing-sdk/steps";
import { ok } from "node:assert/strict";
import type { InternalCall } from "../interfaces/InternalCall.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { recordApiCall } from "../recordApiCall.ts";
import { sendTlsRequest } from "./sendTlsRequest.ts";

/**
 * Sends a request of a service to the internal address of the scenario's
 * platform, with the client certificate of the internal authority, and
 * records it like every other call, so the coverage gate and the schema steps
 * see the operation.
 */
export async function sendToInternalAddress(
  world: PlatformWorld,
  call: InternalCall,
): Promise<IHttpExchange> {
  ok(world.internalTls, "The platform must answer at its internal address.");
  const { certificates, platformPort } = world.internalTls;
  const headers = Object.fromEntries(
    Object.entries(call.headers ?? {}).map(([name, value]) => [name, interpolate(value, world.values)]),
  );
  const body = call.body === undefined ? undefined : interpolate(call.body, world.values);
  const exchange = await sendTlsRequest({
    port: platformPort,
    method: call.method,
    path: interpolate(call.path, world.values),
    headers: {
      ...(body === undefined ? {} : { "content-type": "application/vnd.api+json" }),
      ...headers,
    },
    ...(body === undefined ? {} : { body }),
    ...(call.holdBack === undefined ? {} : { holdBack: call.holdBack }),
    authorityFile: certificates.authorityFile,
    client: certificates.gateway,
  });
  const operation = recordApiCall({
    method: exchange.request.method,
    path: exchange.request.path,
    status: exchange.response.status,
  });
  const recorded = operation === undefined ? exchange : { ...exchange, operation };
  world.exchanges.push(recorded);
  return recorded;
}

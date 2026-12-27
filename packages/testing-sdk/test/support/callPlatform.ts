import { interpolate, sendHttpRequest } from "@fundusstack/testing-sdk/steps";
import { type IFakePlatformWorld } from "@fundusstack/testing-sdk/fakes";
import type { PlatformCall } from "./interfaces/PlatformCall.ts";

/** Sends a request to the fake platform's API with a bearer token and records the exchange. */
export async function callPlatform(world: IFakePlatformWorld, input: PlatformCall): Promise<void> {
  const body = input.body === undefined ? undefined : interpolate(input.body, world.values);
  const request = {
    method: input.method,
    host: new URL(world.fakePlatform.url).host,
    path: interpolate(input.path, world.values),
    headers: {
      authorization: `Bearer ${input.token}`,
      ...(body === undefined ? {} : { "content-type": "application/vnd.api+json" }),
      ...input.headers,
    },
    ...(body === undefined ? {} : { body }),
  };
  const response = await sendHttpRequest({ port: world.fakePlatform.port, ...request });
  world.recordExchange({ request, response });
}

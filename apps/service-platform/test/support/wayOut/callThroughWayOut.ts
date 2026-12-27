import { createWayOutFetch, type IWayOutRequestInit } from "@fundusstack/server-sdk/http";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";

/**
 * Calls a URL through the way out of the scenario as a service does, with
 * `createWayOutFetch` and the JWT the scenario holds (`{wayOutToken}`, none
 * without it).
 *
 * @param world - The scenario.
 * @param url - The URL to call.
 * @param init - The request.
 * @returns The result of the client, and the answer of the gateway as it arrived.
 */
export async function callThroughWayOut(world: PlatformWorld, url: string, init: IWayOutRequestInit = {}) {
  const transport = world.wayOut?.fetch ?? world.environment.internalFetch;
  let raw: Response | undefined;
  const send = createWayOutFetch({
    wayOutUrl: world.wayOut?.url ?? world.environment.localWayOutUrl,
    token: async () => world.values.get("wayOutToken") ?? "",
    fetch: async (to, sent) => {
      raw = await transport(to, sent);
      return raw.clone();
    },
  });
  const result = await send(url, init);
  return { result, raw };
}

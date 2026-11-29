import type { HttpExchange } from "./interfaces/HttpExchange.ts";
import type { PlatformWorld } from "./interfaces/PlatformWorld.ts";

/**
 * The scenario's most recent exchange; fails when no `When` step sent a request.
 */
export function requireLastExchange(world: PlatformWorld): HttpExchange {
  const exchange = world.exchanges.at(-1);
  if (exchange === undefined) throw new Error("No request was sent yet; a When step must come first.");
  return exchange;
}

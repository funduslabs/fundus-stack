import type { IHttpExchange } from "../interfaces/IHttpExchange.ts";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";

/**
 * The scenario's most recent exchange; fails when no `When` step sent a request.
 */
export function requireLastExchange(world: IExchangeWorld): IHttpExchange {
  const exchange = world.exchanges.at(-1);
  if (exchange === undefined) throw new Error("No request was sent yet; a When step must come first.");
  return exchange;
}

import type { IExchange } from "./interfaces/IExchange.ts";
import type { IMailWorld } from "./interfaces/IMailWorld.ts";

/**
 * The last exchange of the scenario.
 *
 * @param world - The world of the scenario.
 * @returns The exchange; throws when the scenario sent nothing yet.
 */
export function lastExchange(world: IMailWorld): IExchange {
  const last = world.exchanges.at(-1);
  if (last === undefined) throw new Error("The scenario has sent no request yet.");
  return last;
}

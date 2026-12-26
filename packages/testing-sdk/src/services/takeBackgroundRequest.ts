import { ok } from "node:assert/strict";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import type { IHttpExchange } from "../interfaces/IHttpExchange.ts";
import { contractStateOf } from "./contractStateOf.ts";
import { writeContractState } from "./writeContractState.ts";

/**
 * The oldest request started in the background that no step has checked
 * yet, now marked as checked. Fails the step when there is none.
 *
 * @param world - The scenario's world, which holds the requests started in the background.
 * @returns The exchange of that request, once its response has arrived.
 */
export function takeBackgroundRequest(world: IExchangeWorld): Promise<IHttpExchange> {
  const checked = contractStateOf(world).checkedBackgroundRequestCount ?? 0;
  const started = world.backgroundRequests[checked];
  ok(started, "No request was started.");
  writeContractState(world, { checkedBackgroundRequestCount: checked + 1 });
  return started;
}

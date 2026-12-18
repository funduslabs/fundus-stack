import type { ExchangeWorld } from "../interfaces/ExchangeWorld.ts";
import type { ContractState } from "../interfaces/ContractState.ts";

/** The contract state of each scenario's world. */
const states = new WeakMap<ExchangeWorld, ContractState>();

/**
 * The state the contract steps keep for a scenario, created on first use.
 */
export function contractStateOf(world: ExchangeWorld): ContractState {
  let state = states.get(world);
  if (state === undefined) {
    state = { sweep: [] };
    states.set(world, state);
  }
  return state;
}

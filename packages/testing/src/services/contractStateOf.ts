import type { ExchangeWorld } from "../interfaces/ExchangeWorld.ts";
import type { ContractState } from "../interfaces/ContractState.ts";
import { useContractStates } from "../clients/useContractStates.ts";

/**
 * The state the contract steps keep for a scenario, created on first use.
 */
export function contractStateOf(world: ExchangeWorld): ContractState {
  let state = useContractStates().get(world);
  if (state === undefined) {
    state = { sweep: [] };
    useContractStates().set(world, state);
  }
  return state;
}

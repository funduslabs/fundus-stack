import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import type { IContractState } from "../interfaces/IContractState.ts";
import { useContractStates } from "../clients/useContractStates.ts";

/**
 * The state the contract steps keep for a scenario, created on first use.
 *
 * @param world - The scenario's world the state belongs to.
 * @returns The scenario's state, the same object on every call.
 */
export function contractStateOf(world: IExchangeWorld): IContractState {
  let state = useContractStates().get(world);
  if (state === undefined) {
    state = { sweep: [] };
    useContractStates().set(world, state);
  }
  return state;
}

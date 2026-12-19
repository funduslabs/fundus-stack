import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import type { IContractState } from "../interfaces/IContractState.ts";
import { useContractStates } from "../clients/useContractStates.ts";
import { contractStateOf } from "./contractStateOf.ts";

/**
 * Replaces the contract state of a scenario with a copy that has the
 * given changes.
 *
 * @param world - The scenario's world whose contract state changes.
 * @param changes - The fields to overwrite; the others keep their values.
 */
export function writeContractState(world: IExchangeWorld, changes: Partial<IContractState>): void {
  useContractStates().set(world, { ...contractStateOf(world), ...changes });
}

import { type IMemoized, memoize } from "@fundusstack/core";
import type { ContractState } from "../interfaces/ContractState.ts";
import type { ExchangeWorld } from "../interfaces/ExchangeWorld.ts";

/** The contract state of each scenario's world. */
export const useContractStates: IMemoized<WeakMap<ExchangeWorld, ContractState>> = memoize(
  () => new WeakMap(),
);

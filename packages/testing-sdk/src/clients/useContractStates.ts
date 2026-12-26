import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { IContractState } from "../interfaces/IContractState.ts";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";

/** The contract state of each scenario's world. */
export const useContractStates: IMemoized<WeakMap<IExchangeWorld, IContractState>> = memoize(
  () => new WeakMap(),
);

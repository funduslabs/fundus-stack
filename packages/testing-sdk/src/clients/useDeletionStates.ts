import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { IDeletionState } from "../interfaces/IDeletionState.ts";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";

/** The deletion state of each scenario's world. */
export const useDeletionStates: IMemoized<WeakMap<IExchangeWorld, IDeletionState>> = memoize(
  () => new WeakMap(),
);

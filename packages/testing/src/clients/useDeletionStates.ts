import { type IMemoized, memoize } from "@fundusstack/core";
import type { DeletionState } from "../interfaces/DeletionState.ts";
import type { ExchangeWorld } from "../interfaces/ExchangeWorld.ts";

/** The deletion state of each scenario's world. */
export const useDeletionStates: IMemoized<WeakMap<ExchangeWorld, DeletionState>> = memoize(
  () => new WeakMap(),
);

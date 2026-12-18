import { type IMemoized, memoize } from "@fundusstack/core";
import type { StartState } from "../interfaces/StartState.ts";

/** Progress of the start steps readiness waits for. */
export const useStartState: IMemoized<StartState> = memoize(() => ({
  database: { done: false },
  spiceDbSchema: { done: false },
}));

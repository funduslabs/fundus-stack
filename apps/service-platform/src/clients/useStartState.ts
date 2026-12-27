import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createStartStep } from "../services/createStartStep.ts";
import type { IStartState } from "../interfaces/IStartState.ts";

/** Progress of the start steps readiness waits for. */
export const useStartState: IMemoized<IStartState> = memoize(() => ({
  database: createStartStep(),
  spiceDbSchema: createStartStep(),
}));

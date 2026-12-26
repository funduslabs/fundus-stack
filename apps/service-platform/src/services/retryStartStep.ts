import { setTimeout as sleep } from "node:timers/promises";
import { attempt } from "@fundusstack/platform-sdk/core";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import type { IRetryStartStepArgs } from "../interfaces/IRetryStartStepArgs.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Runs a start step until it succeeds, waiting `durations.startRetry`
 * between attempts, so the service comes up once PostgreSQL or SpiceDB is
 * reachable. Each failure is logged; `GET /api/platform/v1/health/ready`
 * shows that the step is not done.
 *
 * @param context - The work context with the logger.
 * @param input - The step's name, the work, the step state to complete and the signal that stops it.
 */
export async function retryStartStep(context: IWorkContext, input: IRetryStartStepArgs): Promise<void> {
  while (!input.signal.aborted) {
    const ran = await attempt(() => input.run());
    const error = ran.isOk ? (ran.value.isOk ? undefined : ran.value.error) : ran.error;
    if (error === undefined) {
      input.step.complete();
      context.logger.info("start step done", { step: input.name });
      return;
    }
    context.logger.warn("start step failed; retrying", { step: input.name, error });
    // Shutdown aborts the wait; the loop then ends.
    await attempt(() => sleep(usePlatformConfig().durations.startRetry, undefined, { signal: input.signal }));
  }
}

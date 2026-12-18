import { setTimeout as sleep } from "node:timers/promises";
import { attempt } from "@fundusstack/core";
import type { WorkContext } from "../interfaces/WorkContext.ts";
import type { RetryStepInput } from "../interfaces/RetryStepInput.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Runs a start step until it succeeds, waiting `durations.startRetry`
 * between attempts, so the service comes up once PostgreSQL or SpiceDB is
 * reachable. Each failure is logged; `GET /api/platform/v1/health/ready`
 * shows that the step is not done.
 */
export async function retryStartStep(context: WorkContext, input: RetryStepInput): Promise<void> {
  while (!input.signal.aborted) {
    const ran = await attempt(() => input.run());
    const error = ran.isOk ? (ran.value.isOk ? undefined : ran.value.error) : ran.error;
    if (error === undefined) {
      input.step.done = true;
      context.logger.info("start step done", { step: input.name });
      return;
    }
    context.logger.warn("start step failed; retrying", { step: input.name, error });
    // Shutdown aborts the wait; the loop then ends.
    await attempt(() => sleep(usePlatformConfig().durations.startRetry, undefined, { signal: input.signal }));
  }
}

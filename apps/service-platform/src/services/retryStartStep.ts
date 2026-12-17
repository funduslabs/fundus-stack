import { setTimeout as sleep } from "node:timers/promises";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import type { RetryStepInput } from "../interfaces/RetryStepInput.ts";

/**
 * Runs a start step until it succeeds, waiting `durations.startRetry`
 * between attempts, so the service comes up once PostgreSQL or SpiceDB is
 * reachable. Each failure is logged and shown by `/health/ready`.
 */
export async function retryStartStep(context: ApplicationContext, input: RetryStepInput): Promise<void> {
  while (!input.signal.aborted) {
    try {
      await input.run();
      input.step.done = true;
      delete input.step.lastError;
      context.logger.info("start step done", { step: input.name });
      return;
    } catch (error) {
      input.step.lastError = error instanceof Error ? error.message : String(error);
      context.logger.warn("start step failed; retrying", { step: input.name, error });
      await sleep(context.config.durations.startRetry, undefined, { signal: input.signal }).catch(() => {});
    }
  }
}

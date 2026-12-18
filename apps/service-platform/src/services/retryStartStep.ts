import { setTimeout as sleep } from "node:timers/promises";
import { attempt } from "@fundusstack/core";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import type { RetryStepInput } from "../interfaces/RetryStepInput.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Runs a start step until it succeeds, waiting `durations.startRetry`
 * between attempts, so the service comes up once PostgreSQL or SpiceDB is
 * reachable. Each failure is logged and shown by `GET /api/platform/v1/health/ready`.
 */
export async function retryStartStep(context: ApplicationContext, input: RetryStepInput): Promise<void> {
  while (!input.signal.aborted) {
    const ran = await attempt(() => input.run());
    const error = ran.isOk ? (ran.value.isOk ? undefined : ran.value.error) : ran.error;
    if (error === undefined) {
      input.step.done = true;
      delete input.step.lastError;
      context.logger.info("start step done", { step: input.name });
      return;
    }
    input.step.lastError = messageOf(error);
    context.logger.warn("start step failed; retrying", { step: input.name, error });
    // Shutdown aborts the wait; the loop then ends.
    await attempt(() => sleep(usePlatformConfig().durations.startRetry, undefined, { signal: input.signal }));
  }
}

/** What the readiness probe shows of a failure: the message of an error, the detail of a `RequestError`. */
function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "detail" in error) return String(error.detail);
  return String(error);
}

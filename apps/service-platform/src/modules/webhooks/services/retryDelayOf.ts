import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";

/**
 * How long to wait after the given number of failed attempts:
 * `durations.webhookRetry`, doubled with every further attempt.
 */
export function retryDelayOf(context: ApplicationContext, attempts: number): number {
  return context.config.durations.webhookRetry * 2 ** Math.max(0, attempts - 1);
}

import { exponentialBackoff } from "@fundusstack/events-server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * How long to wait after the given number of failed attempts:
 * `durations.webhookRetry`, doubled with every further attempt.
 */
export function retryDelayOf(context: ApplicationContext, attempts: number): number {
  return exponentialBackoff({ baseMs: usePlatformConfig().durations.webhookRetry, attempts });
}

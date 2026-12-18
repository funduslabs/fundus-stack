import { exponentialBackoff } from "@fundusstack/events-server";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * How long to wait after the given number of failed attempts:
 * `durations.webhookRetry`, doubled with every further attempt.
 */
export function retryDelayOf(attempts: number): number {
  return exponentialBackoff({ baseMs: usePlatformConfig().durations.webhookRetry, attempts });
}

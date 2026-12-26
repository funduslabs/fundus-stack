import { exponentialBackoff } from "@fundusstack/server-sdk/events";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * How long to wait after the given number of failed attempts:
 * `durations.webhookRetry`, doubled with every further attempt.
 *
 * @param attempts - The failed attempts of the delivery so far.
 * @returns The delay in milliseconds.
 */
export function retryDelayOf(attempts: number): number {
  return exponentialBackoff({ baseMs: usePlatformConfig().durations.webhookRetry, attempts });
}

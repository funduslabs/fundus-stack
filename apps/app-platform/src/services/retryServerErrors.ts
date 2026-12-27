import { FundusError } from "@fundusstack/platform-sdk/core";

/** How often a failed read is tried again. */
const MAX_RETRIES = 2;

/**
 * Whether a failed read is tried again: not when the platform refused it
 * (a `4xx` such as not found), which another try would not change.
 *
 * @param failureCount How often the read failed.
 * @param error The last error.
 * @returns Whether to try again.
 */
export function retryServerErrors(failureCount: number, error: Error): boolean {
  if (error instanceof FundusError && error.status < 500) return false;
  return failureCount < MAX_RETRIES;
}

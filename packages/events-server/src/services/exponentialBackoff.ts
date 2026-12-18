import type { IExponentialBackoffArgs } from "../interfaces/IExponentialBackoffArgs.ts";

/**
 * How long to wait after the given number of failed attempts: `baseMs`,
 * doubled with every further attempt.
 */
export function exponentialBackoff(input: IExponentialBackoffArgs): number {
  return input.baseMs * 2 ** Math.max(0, input.attempts - 1);
}

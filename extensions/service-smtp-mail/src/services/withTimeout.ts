import { setTimeout as delay } from "node:timers/promises";
import { err, type IResult } from "@fundusstack/platform-sdk/core";

/**
 * Waits for work at most `milliseconds`, then answers `fallback`: the work
 * goes on, but its caller no longer waits for it.
 *
 * @param work - The work, which never rejects.
 * @param milliseconds - How long to wait.
 * @param fallback - The error when the time is up.
 * @returns The outcome of the work, or `fallback`.
 */
export async function withTimeout<TValue, TError>(
  work: Promise<IResult<TValue, TError>>,
  milliseconds: number,
  fallback: TError,
): Promise<IResult<TValue, TError>> {
  const controller = new AbortController();
  const timeout = delay(milliseconds, undefined, { signal: controller.signal }).then(
    () => err(fallback),
    () => err(fallback),
  );
  const outcome = await Promise.race([work, timeout]);
  controller.abort();
  return outcome;
}

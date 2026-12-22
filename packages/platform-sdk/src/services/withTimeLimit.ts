import type { IApiError } from "@fundusstack/api-client";
import { attempt, err, type IResult } from "@fundusstack/core";
import { platformError } from "../errors/platformError.ts";

/**
 * Runs a request to the platform for at most a time. The limit also ends the
 * wait for what ignores the signal, such as a credential.
 *
 * @param limitMs - The time in milliseconds.
 * @param work - The request; its signal aborts at the limit.
 * @returns What the work returned, `gateway_timeout` (`504`) at the limit, or `unavailable` when it threw.
 */
export function withTimeLimit<TValue>(
  limitMs: number,
  work: (signal: AbortSignal) => Promise<IResult<TValue, IApiError>>,
): Promise<IResult<TValue, IApiError>> {
  const limit = new AbortController();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      resolve(err(platformError("gateway_timeout", "The platform did not answer in time.")));
      limit.abort();
    }, limitMs);
    void attempt(() => work(limit.signal)).then((ran) => {
      clearTimeout(timer);
      resolve(ran.isOk ? ran.value : err(platformError("unavailable", "The platform could not be asked.")));
    });
  });
}

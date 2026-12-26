import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { attempt } from "../../core/services/attempt.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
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

import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { platformError } from "../errors/platformError.ts";

/**
 * Waits for an answer others may wait for too, until the signal of this
 * caller aborts.
 *
 * @param answer - The shared answer; it goes on when the signal aborts.
 * @param signal - The signal of the caller, if any.
 * @returns The answer, or `client_closed_request` (`499`).
 */
export function untilAborted<TValue>(
  answer: Promise<IResult<TValue, IApiError>>,
  signal: AbortSignal | undefined,
): Promise<IResult<TValue, IApiError>> {
  if (signal === undefined) return answer;
  return new Promise((resolve) => {
    const handleAbort = (): void =>
      resolve(err(platformError("client_closed_request", "The request was cancelled.")));
    if (signal.aborted) return handleAbort();
    signal.addEventListener("abort", handleAbort, { once: true });
    void answer.then((result) => {
      signal.removeEventListener("abort", handleAbort);
      resolve(result);
    });
  });
}

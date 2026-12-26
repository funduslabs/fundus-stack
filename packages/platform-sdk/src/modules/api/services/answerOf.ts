import { attempt } from "../../core/services/attempt.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IApiError } from "../interfaces/IApiError.ts";

/**
 * Awaits an `openapi-fetch` request.
 *
 * @param service - The name of the service.
 * @param request - The request.
 * @returns Its answer, or `internal` (`502`) for a body that is not JSON and
 *   `unavailable` (`503`) when the request failed otherwise.
 */
export async function answerOf<TAnswer>(
  service: string,
  request: Promise<TAnswer>,
): Promise<IResult<TAnswer, IApiError>> {
  const answer = await attempt(() => request);
  if (answer.isOk) return answer;
  const { error } = answer;
  if (error instanceof SyntaxError) {
    return err({
      code: "internal",
      detail: `The ${service} answered with a body that is not JSON.`,
      status: 502,
      errors: [],
      cause: error,
    });
  }
  return err({
    code: "unavailable",
    detail: `The ${service} could not be asked.`,
    status: 503,
    errors: [],
    cause: error,
  });
}

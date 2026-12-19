import type { IApiError, IJsonApiAnswer } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { answerOf } from "./answerOf.ts";
import { toPlatformError } from "../errors/toPlatformError.ts";

/**
 * Sends a write the platform answers without a body (`204`); an error answer is thrown.
 *
 * @param request - Starts the request; it is called once.
 * @returns Success without a value, or the error of the request or of the platform's error answer.
 */
export async function sendWithoutContent(
  request: () => Promise<IJsonApiAnswer>,
): Promise<IResult<void, IApiError>> {
  const answer = await answerOf(request());
  if (!answer.isOk) return answer;
  const { error, response } = answer.value;
  return response.ok ? ok(undefined) : err(toPlatformError(response, error));
}

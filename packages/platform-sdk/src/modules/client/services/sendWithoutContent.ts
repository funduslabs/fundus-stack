import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IJsonApiAnswer } from "../../api/interfaces/IJsonApiAnswer.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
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

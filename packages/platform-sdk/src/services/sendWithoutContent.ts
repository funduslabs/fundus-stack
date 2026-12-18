import type { ApiError, JsonApiAnswer } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { answerOf } from "./answerOf.ts";
import { toPlatformError } from "../errors/toPlatformError.ts";

/** Sends a write the platform answers without a body (`204`); an error answer is thrown. */
export async function sendWithoutContent(
  request: () => Promise<JsonApiAnswer>,
): Promise<IResult<void, ApiError>> {
  const answer = await answerOf(request());
  if (!answer.isOk) return answer;
  const { error, response } = answer.value;
  return response.ok ? ok(undefined) : err(toPlatformError(response, error));
}

import { err, type IResult } from "@fundusstack/core";
import type { IApiError } from "../interfaces/IApiError.ts";
import type { IJsonApiAnswer } from "../interfaces/IJsonApiAnswer.ts";
import { answerOf } from "./answerOf.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { toServiceError } from "../errors/toServiceError.ts";

/**
 * The `data` of a JSON:API document, read with the SDK's own `toItem`.
 *
 * @param service - The name of the service.
 * @param request - Sends the request.
 * @param operation - The operation, for the error of a malformed answer.
 * @param toItem - Reads `data`.
 * @returns The item, or the error of the answer.
 */
export async function readDocument<TResource>(
  service: string,
  request: () => Promise<IJsonApiAnswer>,
  operation: string,
  toItem: (value: unknown) => IResult<TResource, IApiError>,
): Promise<IResult<TResource, IApiError>> {
  const answer = await answerOf(service, request());
  if (!answer.isOk) return answer;
  const { data, error, response } = answer.value;
  if (!response.ok) return err(toServiceError(service, response, error));
  if (typeof data !== "object" || data === null || !("data" in data))
    return err(malformedAnswer(service, operation));
  return toItem(data.data);
}

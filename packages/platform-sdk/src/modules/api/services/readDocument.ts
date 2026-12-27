import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IApiError } from "../interfaces/IApiError.ts";
import type { IReadDocumentArgs } from "../interfaces/IReadDocumentArgs.ts";
import { answerOf } from "./answerOf.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { toServiceError } from "../errors/toServiceError.ts";

/**
 * The `data` of a JSON:API document, read with the SDK's own `toItem`.
 *
 * @param service - The name of the service.
 * @param args - Sends the request, names the operation and reads `data`.
 * @returns The item, or the error of the answer.
 */
export async function readDocument<TResource>(
  service: string,
  args: IReadDocumentArgs<TResource>,
): Promise<IResult<TResource, IApiError>> {
  const answer = await answerOf(service, args.request());
  if (!answer.isOk) return answer;
  const { data, error, response } = answer.value;
  if (!response.ok) return err(toServiceError(service, response, error));
  if (typeof data !== "object" || data === null || !("data" in data))
    return err(malformedAnswer(service, args.operation));
  return args.toItem(data.data);
}

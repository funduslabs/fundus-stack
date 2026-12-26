import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IJsonApiAnswer } from "../../api/interfaces/IJsonApiAnswer.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { answerOf } from "./answerOf.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { toPlatformError } from "../errors/toPlatformError.ts";
import { toServiceAccount } from "./toServiceAccount.ts";
import type { IVersionedServiceAccount } from "../interfaces/IVersionedServiceAccount.ts";

/**
 * Sends a request answered with one service account and returns it with the answer's `ETag`.
 *
 * @param request - Starts the request; it is called once.
 * @param operation - The operation that is answered, named in the error for a malformed document.
 * @returns The service account with its ETag (empty when absent), or the error of the request or answer.
 */
export async function readServiceAccount(
  request: () => Promise<IJsonApiAnswer>,
  operation: string,
): Promise<IResult<IVersionedServiceAccount, IApiError>> {
  const answered = await answerOf(request());
  if (!answered.isOk) return answered;
  const { data, error, response } = answered.value;
  if (!response.ok) return err(toPlatformError(response, error));
  if (typeof data !== "object" || data === null || !("data" in data)) return err(malformedAnswer(operation));
  const serviceAccount = toServiceAccount(data.data, operation);
  if (!serviceAccount.isOk) return serviceAccount;
  return ok({ serviceAccount: serviceAccount.value, etag: response.headers.get("etag") ?? "" });
}

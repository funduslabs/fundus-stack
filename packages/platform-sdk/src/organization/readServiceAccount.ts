import type { ApiError, JsonApiAnswer } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { answerOf } from "../http/answerOf.ts";
import { malformedAnswer } from "../http/malformedAnswer.ts";
import { toPlatformError } from "../http/toPlatformError.ts";
import { toServiceAccount } from "../http/toServiceAccount.ts";
import type { VersionedServiceAccount } from "../interfaces/VersionedServiceAccount.ts";

/** Sends a request answered with one service account and returns it with the answer's `ETag`. */
export async function readServiceAccount(
  request: () => Promise<JsonApiAnswer>,
  operation: string,
): Promise<IResult<VersionedServiceAccount, ApiError>> {
  const answered = await answerOf(request());
  if (!answered.isOk) return answered;
  const { data, error, response } = answered.value;
  if (!response.ok) return err(toPlatformError(response, error));
  if (typeof data !== "object" || data === null || !("data" in data)) return err(malformedAnswer(operation));
  const serviceAccount = toServiceAccount(data.data, operation);
  if (!serviceAccount.isOk) return serviceAccount;
  return ok({ serviceAccount: serviceAccount.value, etag: response.headers.get("etag") ?? "" });
}

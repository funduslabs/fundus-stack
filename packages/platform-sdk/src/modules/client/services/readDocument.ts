import { answerOf } from "./answerOf.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { toPlatformError } from "../errors/toPlatformError.ts";
import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IJsonApiAnswer } from "../../api/interfaces/IJsonApiAnswer.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { IDocumentAnswer } from "../interfaces/IDocumentAnswer.ts";

/**
 * Sends a request answered with one JSON:API resource and returns the
 * resource object unread, the document's `meta` and the `ETag`, for
 * resources whose relationships, meta or version matter.
 *
 * @param request - Starts the request; it is called once.
 * @param operation - The operation that is answered, named in the error for a malformed document.
 * @returns The resource object, the meta and the ETag (`null` when absent), or the error of the request or answer.
 */
export async function readDocument(
  request: () => Promise<IJsonApiAnswer>,
  operation: string,
): Promise<IResult<IDocumentAnswer, IApiError>> {
  const answer = await answerOf(request());
  if (!answer.isOk) return answer;
  const { data, error, response } = answer.value;
  if (!response.ok) return err(toPlatformError(response, error));
  if (typeof data !== "object" || data === null || !("data" in data)) return err(malformedAnswer(operation));
  const etag = response.headers.get("etag");
  return ok({
    data: data.data,
    meta: "meta" in data ? data.meta : undefined,
    etag: etag === "" ? null : etag,
  });
}

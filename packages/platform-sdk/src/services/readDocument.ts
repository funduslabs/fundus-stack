import { answerOf } from "./answerOf.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { toPlatformError } from "../errors/toPlatformError.ts";
import type { IApiError, IJsonApiAnswer } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";

/** A JSON:API document with one resource, as answered. */
interface DocumentAnswer {
  /** The resource object in `data`, unread. */
  readonly data: unknown;
  /** `meta` of the document, if any. */
  readonly meta: unknown;
  /** The `ETag` of the answer, if any. */
  readonly etag: string | null;
}

/**
 * Sends a request answered with one JSON:API resource and returns the
 * resource object unread, the document's `meta` and the `ETag`, for
 * resources whose relationships, meta or version matter.
 */
export async function readDocument(
  request: () => Promise<IJsonApiAnswer>,
  operation: string,
): Promise<IResult<DocumentAnswer, IApiError>> {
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

import { answerOf, malformedAnswer, toPlatformError } from "./platformJsonApi.ts";
import type { JsonApiAnswer } from "@fundusstack/api-client";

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
  request: () => Promise<JsonApiAnswer>,
  operation: string,
): Promise<DocumentAnswer> {
  const { data, error, response } = await answerOf(request());
  if (!response.ok) throw toPlatformError(response, error);
  if (typeof data !== "object" || data === null || !("data" in data)) throw malformedAnswer(operation);
  const etag = response.headers.get("etag");
  return { data: data.data, meta: "meta" in data ? data.meta : undefined, etag: etag === "" ? null : etag };
}

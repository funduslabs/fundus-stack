import type { JsonApiAnswer } from "../interfaces/JsonApiAnswer.ts";
import { answerOf } from "./answerOf.ts";
import { malformedAnswer } from "./malformedAnswer.ts";
import { toServiceError } from "./toServiceError.ts";

/**
 * Sends a read of one resource and returns `data` of the JSON:API document
 * answered, read with `toItem`.
 */
export async function readDocument<TResource>(
  service: string,
  request: () => Promise<JsonApiAnswer>,
  operation: string,
  toItem: (value: unknown) => TResource,
): Promise<TResource> {
  const { data, error, response } = await answerOf(service, request());
  if (!response.ok) throw toServiceError(service, response, error);
  if (typeof data !== "object" || data === null || !("data" in data))
    throw malformedAnswer(service, operation);
  return toItem(data.data);
}

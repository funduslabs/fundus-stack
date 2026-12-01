import type { JsonApiAnswer } from "../interfaces/JsonApiAnswer.ts";
import type { ResourceReading } from "../interfaces/ResourceReading.ts";
import { answerOf } from "./answerOf.ts";
import { malformedAnswer } from "./malformedAnswer.ts";
import { toPlatformError } from "./toPlatformError.ts";
import { toResource } from "./toResource.ts";

/** Sends a read of one resource and returns the resource of the JSON:API document answered. */
export async function readResource<TResource>(
  request: () => Promise<JsonApiAnswer>,
  reading: ResourceReading,
): Promise<TResource> {
  const { data, error, response } = await answerOf(request());
  if (!response.ok) throw toPlatformError(response, error);
  if (typeof data !== "object" || data === null || !("data" in data))
    throw malformedAnswer(reading.operation);
  return toResource<TResource>(data.data, reading);
}

import type { JsonApiAnswer } from "../interfaces/JsonApiAnswer.ts";
import type { ResourcePage } from "../interfaces/ResourcePage.ts";
import { answerOf } from "./answerOf.ts";
import { malformedAnswer } from "./malformedAnswer.ts";
import { nextCursor } from "./nextCursor.ts";
import { toServiceError } from "./toServiceError.ts";

/**
 * Sends the read of one page of a JSON:API list (resources or resource
 * identifiers) and returns each item of `data` read with `toItem`, and the cursor of
 * `links.next`.
 */
export async function readResourcePage<TItem>(
  service: string,
  request: () => Promise<JsonApiAnswer>,
  operation: string,
  toItem: (value: unknown) => TItem,
): Promise<ResourcePage<TItem>> {
  const { data, error, response } = await answerOf(service, request());
  if (!response.ok) throw toServiceError(service, response, error);
  if (typeof data !== "object" || data === null || !("data" in data) || !Array.isArray(data.data)) {
    throw malformedAnswer(service, operation);
  }
  const links = "links" in data ? data.links : undefined;
  if (links !== undefined && (typeof links !== "object" || links === null || Array.isArray(links))) {
    throw malformedAnswer(service, operation);
  }
  const next = links !== undefined && "next" in links ? links.next : undefined;
  if (next !== undefined && next !== null && typeof next !== "string")
    throw malformedAnswer(service, operation);
  return { items: data.data.map(toItem), after: nextCursor(service, next, operation) };
}

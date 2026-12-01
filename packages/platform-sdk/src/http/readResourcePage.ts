import type { JsonApiAnswer } from "../interfaces/JsonApiAnswer.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { answerOf } from "./answerOf.ts";
import { malformedAnswer } from "./malformedAnswer.ts";
import { nextCursor } from "./nextCursor.ts";
import { toPlatformError } from "./toPlatformError.ts";

/**
 * Sends the read of one page of a JSON:API list (resources or resource
 * identifiers) and returns each item of `data` read with `toItem`, and the cursor of
 * `links.next`.
 */
export async function readResourcePage<TItem>(
  request: () => Promise<JsonApiAnswer>,
  operation: string,
  toItem: (value: unknown) => TItem,
): Promise<PlatformPage<TItem>> {
  const { data, error, response } = await answerOf(request());
  if (!response.ok) throw toPlatformError(response, error);
  if (typeof data !== "object" || data === null || !("data" in data) || !Array.isArray(data.data)) {
    throw malformedAnswer(operation);
  }
  const links = "links" in data ? data.links : undefined;
  if (links !== undefined && (typeof links !== "object" || links === null || Array.isArray(links))) {
    throw malformedAnswer(operation);
  }
  const next = links !== undefined && "next" in links ? links.next : undefined;
  if (next !== undefined && next !== null && typeof next !== "string") throw malformedAnswer(operation);
  return { items: data.data.map(toItem), after: nextCursor(next, operation) };
}

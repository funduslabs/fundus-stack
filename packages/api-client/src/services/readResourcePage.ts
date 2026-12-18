import { err, type IResult, ok } from "@fundusstack/core";
import type { IApiError } from "../interfaces/IApiError.ts";
import type { IJsonApiAnswer } from "../interfaces/IJsonApiAnswer.ts";
import type { IResourcePage } from "../interfaces/IResourcePage.ts";
import { answerOf } from "./answerOf.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { nextCursor } from "./nextCursor.ts";
import { toServiceError } from "../errors/toServiceError.ts";

/**
 * One page of a list: each item of `data` read with `toItem`, and the
 * `page[after]` cursor of `links.next`.
 *
 * @param service - The name of the service.
 * @param request - Sends the request.
 * @param operation - The operation, for the error of a malformed answer.
 * @param toItem - Reads one item.
 * @returns The page, or the error of the answer or of its first unreadable item.
 */
export async function readResourcePage<TItem>(
  service: string,
  request: () => Promise<IJsonApiAnswer>,
  operation: string,
  toItem: (value: unknown) => IResult<TItem, IApiError>,
): Promise<IResult<IResourcePage<TItem>, IApiError>> {
  const answer = await answerOf(service, request());
  if (!answer.isOk) return answer;
  const { data, error, response } = answer.value;
  if (!response.ok) return err(toServiceError(service, response, error));
  if (typeof data !== "object" || data === null || !("data" in data) || !Array.isArray(data.data)) {
    return err(malformedAnswer(service, operation));
  }
  const links = "links" in data ? data.links : undefined;
  if (links !== undefined && (typeof links !== "object" || links === null || Array.isArray(links))) {
    return err(malformedAnswer(service, operation));
  }
  const next = links !== undefined && "next" in links ? links.next : undefined;
  if (next !== undefined && next !== null && typeof next !== "string")
    return err(malformedAnswer(service, operation));
  const after = nextCursor(service, next, operation);
  if (!after.isOk) return after;
  const items: TItem[] = [];
  for (const value of data.data) {
    const item = toItem(value);
    if (!item.isOk) return item;
    items.push(item.value);
  }
  return ok({ items, after: after.value });
}

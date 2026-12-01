import { malformedAnswer } from "./malformedAnswer.ts";

/**
 * The `page[after]` cursor of a `links.next` URL, absolute or relative
 * (JSON:API cursor pagination profile); `undefined` when there is no next
 * page. A next link that is no URL or has no cursor is a malformed answer.
 */
export function nextCursor(link: string | null | undefined, operation: string): string | undefined {
  if (link === null || link === undefined) return undefined;
  const cursor = URL.canParse(link, "http://platform.invalid")
    ? new URL(link, "http://platform.invalid").searchParams.get("page[after]")
    : null;
  if (cursor === null || cursor === "") throw malformedAnswer(operation);
  return cursor;
}

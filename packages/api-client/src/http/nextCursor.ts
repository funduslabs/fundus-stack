import { malformedAnswer } from "./malformedAnswer.ts";

/**
 * The `page[after]` cursor of a `links.next` URL, absolute or relative
 * (JSON:API cursor pagination profile); `undefined` when there is no next
 * page. A next link that is no URL or has not exactly one non-blank cursor
 * is a malformed answer.
 */
export function nextCursor(
  service: string,
  link: string | null | undefined,
  operation: string,
): string | undefined {
  if (link === null || link === undefined) return undefined;
  const cursors = URL.canParse(link, "http://service.invalid")
    ? new URL(link, "http://service.invalid").searchParams.getAll("page[after]")
    : [];
  const [cursor] = cursors;
  if (cursors.length !== 1 || cursor === undefined || cursor.trim() === "") {
    throw malformedAnswer(service, operation);
  }
  return cursor;
}

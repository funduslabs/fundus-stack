import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { IApiError } from "../interfaces/IApiError.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";

/**
 * The `page[after]` cursor of a `links.next` URL.
 *
 * @param service - The name of the service.
 * @param link - The `links.next` of the answer.
 * @param operation - The operation that was answered.
 * @returns The cursor, `undefined` on the last page, or `internal` (`502`) for
 *   a link without exactly one cursor.
 */
export function nextCursor(
  service: string,
  link: string | null | undefined,
  operation: string,
): IResult<string | undefined, IApiError> {
  if (link === null || link === undefined) return ok(undefined);
  const cursors = URL.canParse(link, "http://service.invalid")
    ? new URL(link, "http://service.invalid").searchParams.getAll("page[after]")
    : [];
  const [cursor] = cursors;
  if (cursors.length !== 1 || cursor === undefined || cursor.trim() === "") {
    return err(malformedAnswer(service, operation));
  }
  return ok(cursor);
}

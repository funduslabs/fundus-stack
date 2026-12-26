import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { decodeCursor } from "./decodeCursor.ts";
import type { ICursorPage } from "../interfaces/ICursorPage.ts";
import type { IPageQuery } from "../interfaces/IPageQuery.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";

const DEFAULT_PAGE_SIZE = 50;

/**
 * Reads the cursor pagination parameters of a validated list query.
 * `page[after]` and `page[before]` together are a `400`.
 *
 * @param query - The validated query with `page[size]`, `page[after]` and `page[before]`.
 * @returns The page size and the cursor with its direction, or `invalid_request` (`400`) when both cursors are given.
 */
export function parsePageParameters(query: IPageQuery): IResult<ICursorPage, IRequestError> {
  const after = query["page[after]"];
  const before = query["page[before]"];
  if (after !== undefined && before !== undefined) {
    return err({
      code: "invalid_request",
      detail: "Use either page[after] or page[before], not both.",
      source: { parameter: "page[before]" },
    });
  }
  const size = query["page[size]"] ?? DEFAULT_PAGE_SIZE;
  if (after !== undefined) {
    const cursor = decodeCursor(after, "page[after]");
    return cursor.isOk ? ok({ size, after: cursor.value }) : cursor;
  }
  if (before !== undefined) {
    const cursor = decodeCursor(before, "page[before]");
    return cursor.isOk ? ok({ size, before: cursor.value }) : cursor;
  }
  return ok({ size });
}

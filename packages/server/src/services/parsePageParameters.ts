import { err, type IResult, ok } from "@fundusstack/core";
import { decodeCursor } from "./decodeCursor.ts";
import type { CursorPage } from "../interfaces/CursorPage.ts";
import type { PageQuery } from "../interfaces/PageQuery.ts";
import type { RequestError } from "../interfaces/RequestError.ts";

const DEFAULT_PAGE_SIZE = 50;

/**
 * Reads the cursor pagination parameters of a validated list query.
 * `page[after]` and `page[before]` together are a `400`.
 */
export function parsePageParameters(query: PageQuery): IResult<CursorPage, RequestError> {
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

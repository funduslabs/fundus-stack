import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { encodeCursor } from "./encodeCursor.ts";
import type { ICursorPage } from "../interfaces/ICursorPage.ts";
import type { IListPage } from "../interfaces/IListPage.ts";
import type { IReadListPageArgs } from "../interfaces/IReadListPageArgs.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import type { ISortField } from "../interfaces/ISortField.ts";
import { parsePageParameters } from "./parsePageParameters.ts";
import { parseSort } from "./parseSort.ts";
import { readCursorValues } from "./readCursorValues.ts";

/**
 * Reads one page of a list with keyset pagination and the cursor
 * pagination profile: parses `sort` and `page[…]`, asks the repository for
 * one row more than the page (backwards for `page[before]`), and returns
 * the rows with the cursors of the next and previous page.
 *
 * @param input - The query, the sortable fields, the page size limits and the function that reads rows.
 * @returns The page with its cursors, `invalid_request` (`400`) for a bad `sort`, `page[…]` or cursor, or the error of `readRows`.
 */
export async function readListPage<TRow>(
  input: IReadListPageArgs<TRow>,
): Promise<IResult<IListPage<TRow>, IRequestError>> {
  const requested = parseSort({ value: input.query.sort, allowed: input.sortable });
  if (!requested.isOk) return requested;
  const sort: ISortField[] = [
    ...(requested.value.length > 0 ? requested.value : input.defaultSort),
    { field: "id", direction: "ascending" },
  ];
  const parsed = parsePageParameters(input.query);
  if (!parsed.isOk) return parsed;
  const page = parsed.value;
  const cursor = cursorValuesOf(sort, page, input.timestampFields);
  if (!cursor.isOk) return cursor;
  const read = await input.readRows({
    sort: page.before === undefined ? sort : sort.map(reverse),
    ...(cursor.value === undefined ? {} : { cursor: cursor.value }),
    limit: page.size + 1,
  });
  if ("isOk" in read && !read.isOk) return read;
  const rows = "isOk" in read ? read.value : read;
  return ok(
    listPageOf(rows, page, (row) => encodeCursor(sort.map((field) => input.valueOf(row, field.field)))),
  );
}

/** The values of the page's cursor (`page[before]` or `page[after]`), or none on the first page. */
function cursorValuesOf(
  sort: readonly ISortField[],
  page: ICursorPage,
  timestampFields: readonly string[],
): IResult<string[] | undefined, IRequestError> {
  const decoded = page.before ?? page.after;
  if (decoded === undefined) return ok(undefined);
  const parameter = page.before === undefined ? "page[after]" : "page[before]";
  return readCursorValues(sort, { values: decoded, parameter, timestampFields });
}

/**
 * The page of the rows read, which hold one row more than the page when
 * there are more, in reading order (backwards for `page[before]`), with the
 * cursors of the next and previous page.
 */
function listPageOf<TRow>(
  read: readonly TRow[],
  page: ICursorPage,
  cursorOf: (row: TRow) => string,
): IListPage<TRow> {
  const isBackwards = page.before !== undefined;
  const hasMore = read.length > page.size;
  const rows = isBackwards ? read.slice(0, page.size).toReversed() : read.slice(0, page.size);
  const first = rows[0];
  const last = rows.at(-1);
  const hasNext = isBackwards || hasMore;
  const hasPrevious = isBackwards ? hasMore : page.after !== undefined;
  return {
    rows,
    ...(hasNext && last !== undefined ? { nextCursor: cursorOf(last) } : {}),
    ...(hasPrevious && first !== undefined ? { previousCursor: cursorOf(first) } : {}),
  };
}

/** The same sort field in the other direction, for reading a page backwards. */
function reverse(field: ISortField): ISortField {
  return { field: field.field, direction: field.direction === "ascending" ? "descending" : "ascending" };
}

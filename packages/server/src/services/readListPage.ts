import { type IResult, ok } from "@fundusstack/core";
import { encodeCursor } from "./encodeCursor.ts";
import type { ListPage } from "../interfaces/ListPage.ts";
import type { ListPageInput } from "../interfaces/ListPageInput.ts";
import type { RequestError } from "../interfaces/RequestError.ts";
import type { SortField } from "../interfaces/SortField.ts";
import { parsePageParameters } from "./parsePageParameters.ts";
import { parseSort } from "./parseSort.ts";
import { readCursorValues } from "./readCursorValues.ts";

/**
 * Reads one page of a list with keyset pagination and the cursor
 * pagination profile: parses `sort` and `page[…]`, asks the repository for
 * one row more than the page (backwards for `page[before]`), and returns
 * the rows with the cursors of the next and previous page.
 */
export async function readListPage<TRow>(
  input: ListPageInput<TRow>,
): Promise<IResult<ListPage<TRow>, RequestError>> {
  const requested = parseSort({ value: input.query.sort, allowed: input.sortable });
  if (!requested.isOk) return requested;
  const sort: SortField[] = [
    ...(requested.value.length > 0 ? requested.value : input.defaultSort),
    { field: "id", direction: "ascending" },
  ];
  const parsed = parsePageParameters(input.query);
  if (!parsed.isOk) return parsed;
  const page = parsed.value;
  const backwards = page.before !== undefined;
  const decoded = page.before ?? page.after;
  const parameter = backwards ? "page[before]" : "page[after]";
  const cursor =
    decoded === undefined
      ? ok(undefined)
      : readCursorValues(sort, { values: decoded, parameter, timestampFields: input.timestampFields });
  if (!cursor.isOk) return cursor;
  const read = await input.readRows({
    sort: backwards ? sort.map(reverse) : sort,
    ...(cursor.value === undefined ? {} : { cursor: cursor.value }),
    limit: page.size + 1,
  });
  const hasMore = read.length > page.size;
  const rows = backwards ? read.slice(0, page.size).toReversed() : read.slice(0, page.size);
  const first = rows[0];
  const last = rows.at(-1);
  const hasNext = backwards || hasMore;
  const hasPrevious = backwards ? hasMore : page.after !== undefined;
  const cursorOf = (row: TRow): string => encodeCursor(sort.map((field) => input.valueOf(row, field.field)));
  return ok({
    rows,
    ...(hasNext && last !== undefined ? { nextCursor: cursorOf(last) } : {}),
    ...(hasPrevious && first !== undefined ? { previousCursor: cursorOf(first) } : {}),
  });
}

/** The same sort field in the other direction, for reading a page backwards. */
function reverse(field: SortField): SortField {
  return { field: field.field, direction: field.direction === "ascending" ? "descending" : "ascending" };
}

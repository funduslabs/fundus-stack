import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakePage } from "../interfaces/IFakePage.ts";
import type { IPageOfArgs } from "../interfaces/IPageOfArgs.ts";

/** Default `page[size]` of a list. */
const DEFAULT_PAGE_SIZE = 50;

/** Largest `page[size]` of a list. */
const MAX_PAGE_SIZE = 200;

/**
 * One page of sorted items by the cursor pagination profile: at most
 * `page[size]` items after the key `page[after]` or before the key
 * `page[before]`, with `links.next` and `links.prev`, null at the ends.
 * `page[after]` and `page[before]` together are a `400`.
 *
 * @param input - All items, the function that gives each its sort key and cursor, and the request URL.
 * @returns The page's items and links, or `invalid_request` for a bad `page[size]` or both cursors.
 */
export function pageOf<TValue>(input: IPageOfArgs<TValue>): IResult<IFakePage<TValue>, IFakeError> {
  const query = input.url.searchParams;
  const read = pageSizeOf(query.get("page[size]"));
  if (!read.isOk) return read;
  const size = read.value;
  const after = query.get("page[after]");
  const before = query.get("page[before]");
  if (after !== null && before !== null) {
    return err(refused("page[before]", "Use either page[after] or page[before], not both."));
  }
  const sorted = input.items.toSorted((left, right) => (input.keyOf(left) < input.keyOf(right) ? -1 : 1));
  const rest = sorted.filter((item) => {
    if (after !== null) return input.keyOf(item) > after;
    return before === null || input.keyOf(item) < before;
  });
  const items = before === null ? rest.slice(0, size) : rest.slice(-size);
  const hasNext = before !== null || rest.length > size;
  const hasPrevious = before === null ? after !== null : rest.length > size;
  return ok({
    items,
    links: {
      self: `${input.url.pathname}${input.url.search}`,
      next: hasNext ? linkOf(input, "page[after]", items.at(-1)) : null,
      prev: hasPrevious ? linkOf(input, "page[before]", items[0]) : null,
    },
  });
}

/** The `page[size]` of a request, the default without one; `400` when it is not 1 to 200. */
function pageSizeOf(parameter: string | null): IResult<number, IFakeError> {
  const size = parameter === null ? DEFAULT_PAGE_SIZE : Number(parameter);
  if (!Number.isInteger(size) || size < 1 || size > MAX_PAGE_SIZE) {
    return err(refused("page[size]", `page[size] must be 1 to ${MAX_PAGE_SIZE}.`));
  }
  return ok(size);
}

/** The link to the page after or before `item`, the request's URL with that cursor alone; `null` without an item. */
function linkOf<TValue>(
  input: IPageOfArgs<TValue>,
  parameter: string,
  item: TValue | undefined,
): string | null {
  if (item === undefined) return null;
  const url = new URL(input.url);
  url.searchParams.delete("page[after]");
  url.searchParams.delete("page[before]");
  url.searchParams.set(parameter, input.keyOf(item));
  return `${url.pathname}${url.search}`;
}

/** `400` `invalid_request` for a query parameter. */
function refused(parameter: string, detail: string): IFakeError {
  return { code: "invalid_request", detail, source: { parameter } };
}

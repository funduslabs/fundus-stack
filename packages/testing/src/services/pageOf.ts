import { err, type IResult, ok } from "@fundusstack/core";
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
  const sizeParameter = query.get("page[size]");
  const size = sizeParameter === null ? DEFAULT_PAGE_SIZE : Number(sizeParameter);
  if (!Number.isInteger(size) || size < 1 || size > MAX_PAGE_SIZE) {
    return err(refused("page[size]", `page[size] must be 1 to ${MAX_PAGE_SIZE}.`));
  }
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
  const link = (parameter: string, item: TValue | undefined): string | null => {
    if (item === undefined) return null;
    const url = new URL(input.url);
    url.searchParams.delete("page[after]");
    url.searchParams.delete("page[before]");
    url.searchParams.set(parameter, input.keyOf(item));
    return `${url.pathname}${url.search}`;
  };
  return ok({
    items,
    links: {
      self: `${input.url.pathname}${input.url.search}`,
      next: hasNext ? link("page[after]", items.at(-1)) : null,
      prev: hasPrevious ? link("page[before]", items[0]) : null,
    },
  });
}

/** `400` `invalid_request` for a query parameter. */
function refused(parameter: string, detail: string): IFakeError {
  return { code: "invalid_request", detail, source: { parameter } };
}

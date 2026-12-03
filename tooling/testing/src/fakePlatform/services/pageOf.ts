import { FundusError } from "@funduslabs/core";
import type { FakePage } from "../interfaces/FakePage.ts";
import type { PageInput } from "../interfaces/PageInput.ts";

/** Default `page[size]` of the authorisation API's lists. */
const DEFAULT_PAGE_SIZE = 100;

/** Largest `page[size]` of the authorisation API's lists. */
const MAX_PAGE_SIZE = 1000;

/**
 * One page of sorted items by the cursor pagination profile: the items
 * after the key `page[after]`, at most `page[size]`, and `links.next`
 * when more follow.
 */
export function pageOf<T>(input: PageInput<T>): FakePage<T> {
  const sizeParameter = input.url.searchParams.get("page[size]");
  const size = sizeParameter === null ? DEFAULT_PAGE_SIZE : Number(sizeParameter);
  if (!Number.isInteger(size) || size < 1 || size > MAX_PAGE_SIZE) {
    throw new FundusError("invalid_request", `page[size] must be 1 to ${MAX_PAGE_SIZE}.`, {
      status: 400,
      details: { source: { parameter: "page[size]" } },
    });
  }
  const after = input.url.searchParams.get("page[after]");
  const sorted = input.items.toSorted((left, right) => (input.keyOf(left) < input.keyOf(right) ? -1 : 1));
  const rest = after === null ? sorted : sorted.filter((item) => input.keyOf(item) > after);
  const items = rest.slice(0, size);
  const last = items.at(-1);
  let next: string | null = null;
  if (rest.length > size && last !== undefined) {
    const nextUrl = new URL(input.url);
    nextUrl.searchParams.set("page[after]", input.keyOf(last));
    next = `${nextUrl.pathname}${nextUrl.search}`;
  }
  return { items, links: { self: `${input.url.pathname}${input.url.search}`, next } };
}

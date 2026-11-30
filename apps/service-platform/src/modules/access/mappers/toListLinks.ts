import type { IdPage } from "../interfaces/IdPage.ts";

/**
 * The `links` of a plain JSON list of the authorisation API: the request
 * itself and, when more follow, the same request with `page[after]`.
 */
export function toListLinks<TItem>(url: URL, page: IdPage<TItem>): Record<string, string | null> {
  const next = new URL(url);
  if (page.nextCursor !== undefined) next.searchParams.set("page[after]", page.nextCursor);
  return {
    self: `${url.pathname}${url.search}`,
    next: page.nextCursor === undefined ? null : `${next.pathname}${next.search}`,
  };
}

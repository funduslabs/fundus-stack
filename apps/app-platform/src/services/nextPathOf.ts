/**
 * The next page of the collection at `path`: the `page[after]` cursor of
 * the platform's link on the same collection, with the filter and sort of
 * the first request. A link elsewhere, or without a new cursor, ends the
 * collection.
 *
 * @param path The path of the current page.
 * @param link The platform's link of the next page.
 * @returns The path of the next page, or `undefined`.
 */
export function nextPathOf(path: string, link: string): string | undefined {
  const origin = globalThis.location.origin;
  const current = new URL(path, origin);
  const next = new URL(link, origin);
  const after = next.searchParams.get("page[after]");
  if (next.origin !== origin || next.pathname !== current.pathname) return undefined;
  if (after === null || after === "" || after === current.searchParams.get("page[after]")) return undefined;
  current.searchParams.set("page[after]", after);
  return `${current.pathname}${current.search}`;
}

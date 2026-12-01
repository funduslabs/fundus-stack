/**
 * The `page[after]` cursor of a `links.next` URL, absolute or relative
 * (JSON:API cursor pagination profile); `undefined` when there is no next
 * page.
 */
export function nextCursor(link: string | null | undefined): string | undefined {
  if (link === null || link === undefined) return undefined;
  return new URL(link, "http://platform.invalid").searchParams.get("page[after]") ?? undefined;
}

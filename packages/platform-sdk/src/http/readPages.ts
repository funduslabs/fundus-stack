import type { Page } from "../interfaces/Page.ts";

/**
 * Iterates over the items of a cursor-paginated list (JSON:API cursor
 * pagination profile): requests the next page with the `page[after]` of
 * `links.next` until there is none.
 */
export async function* readPages<TItem>(
  readPage: (after: string | undefined) => Promise<Page<TItem>>,
): AsyncGenerator<TItem> {
  let after: string | undefined;
  do {
    const page = await readPage(after);
    yield* page.items;
    const next = page.next === null || page.next === undefined ? undefined : cursorOf(page.next);
    after = next === after ? undefined : next;
  } while (after !== undefined);
}

/** The `page[after]` cursor of a `links.next` URL, absolute or relative. */
function cursorOf(link: string): string | undefined {
  return new URL(link, "http://platform.invalid").searchParams.get("page[after]") ?? undefined;
}

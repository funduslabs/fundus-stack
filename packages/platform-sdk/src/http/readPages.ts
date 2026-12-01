import type { PlatformPage } from "../interfaces/PlatformPage.ts";

/**
 * Iterates over the items of a cursor-paginated list: requests the next
 * page with the cursor of the previous one until there is none, or until
 * the platform repeats a cursor.
 */
export async function* readPages<TItem>(
  readPage: (after: string | undefined) => Promise<PlatformPage<TItem>>,
): AsyncGenerator<TItem> {
  let after: string | undefined;
  do {
    const page = await readPage(after);
    yield* page.items;
    after = page.after === after ? undefined : page.after;
  } while (after !== undefined);
}

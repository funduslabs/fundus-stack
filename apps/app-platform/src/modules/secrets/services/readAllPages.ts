import type { IListPage } from "../interfaces/IListPage.ts";

/**
 * Every item of a list, reading one page after the other.
 *
 * @param readPage Reads the page after a cursor, the first one without it.
 * @returns The items; rejects with the error of the first page that failed.
 */
export async function readAllPages<TItem>(
  readPage: (after: string | undefined) => Promise<IListPage<TItem>>,
): Promise<readonly TItem[]> {
  const items: TItem[] = [];
  let after: string | undefined;
  do {
    const page = await readPage(after);
    items.push(...page.items);
    after = page.after;
  } while (after !== undefined);
  return items;
}

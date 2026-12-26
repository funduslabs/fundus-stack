import type { ISecretEntry, ISecretEntryPage } from "@fundusstack/server-sdk/secrets";
import type { IListPage } from "@fundusstack/server-sdk/http";

/**
 * A page of a source as a page of a list. It has no page before it, because
 * sources page forward only.
 *
 * @param page - The page as the source answered.
 * @returns The page.
 */
export function sourceListPageOf(page: ISecretEntryPage): IListPage<ISecretEntry> {
  return { rows: page.entries, ...(page.next === undefined ? {} : { nextCursor: page.next }) };
}

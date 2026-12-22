import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IListPage } from "../interfaces/IListPage.ts";
import type { ISecretRow } from "../interfaces/ISecretRow.ts";
import type { ISecretRowsQuery } from "../interfaces/ISecretRowsQuery.ts";

/**
 * An infinite query as the table takes it, with its items as rows.
 *
 * @param query The query.
 * @param toRow The row of an item.
 * @returns The rows and the state of the query; one that is switched off is not pending.
 */
export function rowsQueryOf<TItem>(
  query: UseInfiniteQueryResult<InfiniteData<IListPage<TItem>>>,
  toRow: (item: TItem) => ISecretRow,
): ISecretRowsQuery {
  return {
    rows: query.data?.pages.flatMap((page) => page.items.map(toRow)) ?? [],
    isPending: query.isLoading,
    error: query.error,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: () => void query.fetchNextPage(),
    refetch: () => void query.refetch(),
  };
}

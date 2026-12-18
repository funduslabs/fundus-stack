import type { IPlatformPage } from "@fundusstack/platform-sdk";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { useEffect } from "react";

/**
 * Every item of a list of the platform, reading one page after the other
 * (for pickers that search on the page, such as roles, permissions and
 * owners); the items read so far while it is not done.
 *
 * @param query The infinite query of the list.
 * @returns The items read so far.
 */
export function useAllItems<TItem>(
  query: UseInfiniteQueryResult<InfiniteData<IPlatformPage<TItem>, string | undefined>>,
): readonly TItem[] {
  const { hasNextPage, isFetchingNextPage, isError, fetchNextPage } = query;
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, isError, fetchNextPage]);
  return query.data?.pages.flatMap((page) => page.items) ?? [];
}

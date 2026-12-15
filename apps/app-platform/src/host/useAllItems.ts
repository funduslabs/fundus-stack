import type { PlatformPage } from "@fundusstack/platform-sdk";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { useEffect } from "react";

/**
 * Every item of a list of the platform, reading one page after the other
 * (for pickers that search on the page, such as roles, permissions and
 * owners); the items read so far while it is not done.
 */
export function useAllItems<TItem>(
  query: UseInfiniteQueryResult<InfiniteData<PlatformPage<TItem>, string | undefined>>,
): readonly TItem[] {
  const { hasNextPage, isFetchingNextPage, isError, fetchNextPage } = query;
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, isError, fetchNextPage]);
  return query.data?.pages.flatMap((page) => page.items) ?? [];
}

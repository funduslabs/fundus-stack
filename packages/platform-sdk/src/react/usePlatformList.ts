import { type InfiniteData, type UseInfiniteQueryResult, useInfiniteQuery } from "@tanstack/react-query";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { PlatformListQuery } from "./interfaces/PlatformListQuery.ts";
import { platformQueryKey } from "./platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";

/**
 * A list of the platform as an infinite query: one page per request,
 * `fetchNextPage()` reads the next one with the cursor of the last.
 */
export function usePlatformList<TInput extends object, TItem>(
  query: PlatformListQuery<TInput, TItem>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<TItem>, string | undefined>> {
  const { client, tenantId } = usePlatformClient();
  return useInfiniteQuery({
    queryKey: platformQueryKey(tenantId, ...query.key, query.input ?? {}),
    queryFn: ({ pageParam }) =>
      query.readPage(client, {
        ...(query.input as TInput),
        ...(pageParam === undefined ? {} : { after: pageParam }),
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.after,
  });
}

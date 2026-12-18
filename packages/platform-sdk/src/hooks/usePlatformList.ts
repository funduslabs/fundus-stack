import { type InfiniteData, type UseInfiniteQueryResult, useInfiniteQuery } from "@tanstack/react-query";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { IPlatformListQuery } from "../interfaces/IPlatformListQuery.ts";
import { firstPageParam } from "../services/firstPageParam.ts";
import { nextPageParam } from "../services/nextPageParam.ts";
import { platformQueryKey } from "../services/platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";
import { valueOrThrow } from "../services/valueOrThrow.ts";

/**
 * A list of the platform as an infinite query: one page per request,
 * `fetchNextPage()` reads the next one with the cursor of the last.
 *
 * @param query What to read, and the key to cache it under.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function usePlatformList<TInput extends object, TItem>(
  query: IPlatformListQuery<TInput, TItem>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<TItem>, string | undefined>> {
  const { client, ...scope } = usePlatformClient();
  return useInfiniteQuery({
    queryKey: platformQueryKey(scope, ...query.key, query.input),
    queryFn: async ({ pageParam, signal }) =>
      valueOrThrow(
        await query.readPage(client, {
          ...query.input,
          ...(pageParam === undefined ? {} : { after: pageParam }),
          signal,
        }),
      ),
    initialPageParam: firstPageParam(),
    getNextPageParam: nextPageParam,
    // Never the data of another key, which may belong to another principal.
    placeholderData: () => undefined,
  });
}

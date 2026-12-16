import { type InfiniteData, type UseInfiniteQueryResult, useInfiniteQuery } from "@tanstack/react-query";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { PlatformListQuery } from "./interfaces/PlatformListQuery.ts";
import { nextPageParam } from "./nextPageParam.ts";
import { platformQueryKey } from "./platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";
import { valueOrThrow } from "./valueOrThrow.ts";

/**
 * A list of the platform as an infinite query: one page per request,
 * `fetchNextPage()` reads the next one with the cursor of the last.
 */
export function usePlatformList<TInput extends object, TItem>(
  query: PlatformListQuery<TInput, TItem>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<TItem>, string | undefined>> {
  const { client, ...scope } = usePlatformClient();
  return useInfiniteQuery({
    queryKey: platformQueryKey(scope, ...query.key, query.input ?? {}),
    queryFn: async ({ pageParam, signal }) =>
      valueOrThrow(
        await query.readPage(client, {
          ...(query.input as TInput),
          ...(pageParam === undefined ? {} : { after: pageParam }),
          signal,
        }),
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: nextPageParam,
    // Never the data of another key, which may belong to another principal.
    placeholderData: () => undefined,
  });
}

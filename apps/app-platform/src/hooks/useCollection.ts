import { type InfiniteData, type UseInfiniteQueryResult, useInfiniteQuery } from "@tanstack/react-query";
import type { IReadCollection } from "../interfaces/IReadCollection.ts";
import { isHidden } from "../services/isHidden.ts";
import { readCollection } from "../services/readCollection.ts";
import { useHost } from "./useHost.ts";
import { useScopedQueryKey } from "./useScopedQueryKey.ts";

/**
 * A collection of the platform API the SDK does not read (invitations,
 * sessions, tokens, authenticator apps) as an infinite query: the first
 * page from `path`, each further one from the `next` link of the last.
 *
 * @param key The parts of the query key below the principal's scope.
 * @param path The path of the first page.
 * @returns The infinite query.
 */
export function useCollection<TAttributes>(
  key: readonly unknown[],
  path: string,
): UseInfiniteQueryResult<InfiniteData<IReadCollection<TAttributes>, string>> {
  const { fetch } = useHost();
  const scoped = useScopedQueryKey();
  return useInfiniteQuery({
    queryKey: scoped(...key),
    queryFn: ({ pageParam, signal }) => readCollection<TAttributes>(fetch, pageParam, signal),
    initialPageParam: path,
    getNextPageParam: (page) => page.next,
    // A denied or unknown collection stays one: asking again does not change that.
    retry: (failures, error) => !isHidden(error) && failures < 2,
  });
}

import { skipToken, type UseQueryResult, useQuery } from "@tanstack/react-query";
import type { PlatformItemQuery } from "./interfaces/PlatformItemQuery.ts";
import { platformQueryKey } from "./platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";
import { valueOrThrow } from "./valueOrThrow.ts";

/** One resource of the platform as a query; it waits while the id is `undefined`. */
export function usePlatformItem<TItem>(query: PlatformItemQuery<TItem>): UseQueryResult<TItem> {
  const { client, ...scope } = usePlatformClient();
  const { id, read } = query;
  return useQuery({
    queryKey: platformQueryKey(scope, ...query.key, id),
    queryFn:
      id === undefined ? skipToken : async ({ signal }) => valueOrThrow(await read(client, id, { signal })),
    // Never the data of another key, which may belong to another principal.
    placeholderData: () => undefined,
  });
}

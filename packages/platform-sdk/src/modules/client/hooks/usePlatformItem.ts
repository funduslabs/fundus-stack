import { skipToken, type UseQueryResult, useQuery } from "@tanstack/react-query";
import type { IPlatformItemQuery } from "../interfaces/IPlatformItemQuery.ts";
import { platformQueryKey } from "../services/platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";
import { valueOrThrow } from "../services/valueOrThrow.ts";

/**
 * One resource of the platform as a query; it waits while the id is `undefined`.
 *
 * @param query What to read, and the key to cache it under.
 * @returns The query of the resource.
 */
export function usePlatformItem<TItem>(query: IPlatformItemQuery<TItem>): UseQueryResult<TItem> {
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

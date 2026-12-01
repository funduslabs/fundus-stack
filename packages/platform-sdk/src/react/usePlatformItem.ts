import { skipToken, type UseQueryResult, useQuery } from "@tanstack/react-query";
import type { PlatformItemQuery } from "./interfaces/PlatformItemQuery.ts";
import { platformQueryKey } from "./platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";

/** One resource of the platform as a query; it waits while the id is `undefined`. */
export function usePlatformItem<TItem>(query: PlatformItemQuery<TItem>): UseQueryResult<TItem> {
  const { client, tenantId } = usePlatformClient();
  const { id, read } = query;
  return useQuery({
    queryKey: platformQueryKey(tenantId, ...query.key, id),
    queryFn: id === undefined ? skipToken : () => read(client, id),
  });
}

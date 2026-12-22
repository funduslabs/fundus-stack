import { type InfiniteData, useInfiniteQuery, type UseInfiniteQueryResult } from "@tanstack/react-query";
import { SECRETS_PAGE_SIZE } from "../constants/SECRETS_PAGE_SIZE.ts";
import type { IListPage } from "../interfaces/IListPage.ts";
import type { ISourceEntryResource } from "../interfaces/ISourceEntryResource.ts";
import { afterCursor } from "../services/afterCursor.ts";
import { listPageOf } from "../services/listPageOf.ts";
import { retryUnlessSource } from "../services/retryUnlessSource.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * What a secret source has at a path, as it answers now, before a folder is
 * backed by it (`GET /secret-sources/{id}/secret-entries`), page by page.
 *
 * @param secretSourceId The id of the source.
 * @param path The path in the source; `/` for its top level.
 * @returns The infinite query.
 */
export function useSourceEntries(
  secretSourceId: string,
  path: string,
): UseInfiniteQueryResult<InfiniteData<IListPage<ISourceEntryResource>>> {
  const { client, keyOf } = useSecretsStore();
  const firstPage: string | undefined = undefined;
  return useInfiniteQuery({
    queryKey: keyOf("sources", "entries", secretSourceId, path),
    queryFn: async ({ pageParam, signal }) => {
      const { data } = await client.GET("/api/platform/v1/secret-sources/{secretSourceId}/secret-entries", {
        params: {
          path: { secretSourceId },
          query: { "page[size]": SECRETS_PAGE_SIZE, "filter[path]": path, ...afterCursor(pageParam) },
        },
        signal,
      });
      return listPageOf(data);
    },
    initialPageParam: firstPage,
    getNextPageParam: (page: IListPage<ISourceEntryResource>) => page.after,
    retry: retryUnlessSource,
  });
}

import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { SECRETS_PAGE_SIZE } from "../constants/SECRETS_PAGE_SIZE.ts";
import type { IFolderResource } from "../interfaces/IFolderResource.ts";
import { afterCursor } from "../services/afterCursor.ts";
import { listPageOf } from "../services/listPageOf.ts";
import { readAllPages } from "../services/readAllPages.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Every folder whose secrets the user may list (`GET /secret-folders`), by
 * path. A right can be given further down only, so the pages find the way to
 * a folder from the paths of all of them.
 *
 * @returns The query of the folders.
 */
export function useSecretFolders(): UseQueryResult<readonly IFolderResource[]> {
  const { client, keyOf } = useSecretsStore();
  return useQuery({
    queryKey: keyOf("folders", "all"),
    queryFn: ({ signal }) =>
      readAllPages(async (after) => {
        const { data } = await client.GET("/api/platform/v1/secret-folders", {
          params: { query: { "page[size]": SECRETS_PAGE_SIZE, ...afterCursor(after) } },
          signal,
        });
        return listPageOf(data);
      }),
  });
}

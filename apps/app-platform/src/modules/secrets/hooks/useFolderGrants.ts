import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { SECRETS_PAGE_SIZE } from "../constants/SECRETS_PAGE_SIZE.ts";
import type { IFolderGrantResource } from "../interfaces/IFolderGrantResource.ts";
import { afterCursor } from "../services/afterCursor.ts";
import { listPageOf } from "../services/listPageOf.ts";
import { readAllPages } from "../services/readAllPages.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Who has which right on a folder, given there or above
 * (`GET /secret-folders/{id}/secret-folder-grants`), oldest first.
 *
 * @param secretFolderId The id of the folder.
 * @returns The query of the rights.
 */
export function useFolderGrants(secretFolderId: string): UseQueryResult<readonly IFolderGrantResource[]> {
  const { client, keyOf } = useSecretsStore();
  return useQuery({
    queryKey: keyOf("folders", "grants", secretFolderId),
    queryFn: ({ signal }) =>
      readAllPages(async (after) => {
        const { data } = await client.GET(
          "/api/platform/v1/secret-folders/{secretFolderId}/secret-folder-grants",
          {
            params: {
              path: { secretFolderId },
              query: { "page[size]": SECRETS_PAGE_SIZE, ...afterCursor(after) },
            },
            signal,
          },
        );
        return listPageOf(data);
      }),
  });
}

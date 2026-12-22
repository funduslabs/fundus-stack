import { useInfiniteQuery } from "@tanstack/react-query";
import { SECRETS_PAGE_SIZE } from "../constants/SECRETS_PAGE_SIZE.ts";
import type { IListPage } from "../interfaces/IListPage.ts";
import type { IOpenFolder } from "../interfaces/IOpenFolder.ts";
import type { ISecretRowsQuery } from "../interfaces/ISecretRowsQuery.ts";
import type { ISourceEntryResource } from "../interfaces/ISourceEntryResource.ts";
import { afterCursor } from "../services/afterCursor.ts";
import { listPageOf } from "../services/listPageOf.ts";
import { retryUnlessSource } from "../services/retryUnlessSource.ts";
import { rowsQueryOf } from "../services/rowsQueryOf.ts";
import { sourceEntryRowOf } from "../services/sourceEntryRowOf.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * What a secret source has at the open folder, as it answers now
 * (`GET /secret-folders/{id}/secret-entries`), in its order, page by page.
 *
 * @param open The open folder; nothing is read for one of the internal store.
 * @returns The rows.
 */
export function useSourceEntryRows(open: IOpenFolder): ISecretRowsQuery {
  const { client, keyOf } = useSecretsStore();
  const { folder, entryPath, path } = open;
  const secretFolderId = folder?.id ?? "";
  const firstPage: string | undefined = undefined;
  const query = useInfiniteQuery({
    queryKey: keyOf("folders", "entries", secretFolderId, entryPath),
    queryFn: async ({ pageParam, signal }) => {
      const { data } = await client.GET("/api/platform/v1/secret-folders/{secretFolderId}/secret-entries", {
        params: {
          path: { secretFolderId },
          query: {
            "page[size]": SECRETS_PAGE_SIZE,
            "filter[path]": entryPath ?? "/",
            ...afterCursor(pageParam),
          },
        },
        signal,
      });
      return listPageOf(data);
    },
    initialPageParam: firstPage,
    getNextPageParam: (page: IListPage<ISourceEntryResource>) => page.after,
    enabled: entryPath !== undefined && folder !== undefined,
    retry: retryUnlessSource,
  });
  return rowsQueryOf(query, (entry) => sourceEntryRowOf(entry, path, folder?.attributes.sourceName));
}

import { useInfiniteQuery } from "@tanstack/react-query";
import { SECRETS_PAGE_SIZE } from "../constants/SECRETS_PAGE_SIZE.ts";
import type { ISecretResource } from "../interfaces/ISecretResource.ts";
import type { ISecretRowsQuery } from "../interfaces/ISecretRowsQuery.ts";
import type { IListPage } from "../interfaces/IListPage.ts";
import { afterCursor } from "../services/afterCursor.ts";
import { listPageOf } from "../services/listPageOf.ts";
import { rowsQueryOf } from "../services/rowsQueryOf.ts";
import { secretRowOf } from "../services/secretRowOf.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Secrets of the internal store that match a filter, by name, page by page (`GET /secrets`).
 *
 * @param filter The path of a folder or a text to search for; nothing is read without one.
 * @returns The rows.
 */
export function useSecretRows(filter: {
  readonly path?: string | undefined;
  readonly search?: string | undefined;
}): ISecretRowsQuery {
  const { client, keyOf } = useSecretsStore();
  const { path, search } = filter;
  const firstPage: string | undefined = undefined;
  const query = useInfiniteQuery({
    queryKey: keyOf("list", { path, search }),
    queryFn: async ({ pageParam, signal }) => {
      const { data } = await client.GET("/api/platform/v1/secrets", {
        params: {
          query: {
            "page[size]": SECRETS_PAGE_SIZE,
            ...(path === undefined ? {} : { "filter[path]": path }),
            ...(search === undefined ? {} : { "filter[search]": search }),
            ...afterCursor(pageParam),
          },
        },
        signal,
      });
      return listPageOf(data);
    },
    initialPageParam: firstPage,
    getNextPageParam: (page: IListPage<ISecretResource>) => page.after,
    enabled: path !== undefined || search !== undefined,
  });
  return rowsQueryOf(query, secretRowOf);
}

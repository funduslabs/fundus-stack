import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { SECRETS_PAGE_SIZE } from "../constants/SECRETS_PAGE_SIZE.ts";
import type { ISecretSourceResource } from "../interfaces/ISecretSourceResource.ts";
import { afterCursor } from "../services/afterCursor.ts";
import { listPageOf } from "../services/listPageOf.ts";
import { readAllPages } from "../services/readAllPages.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * The secret sources of the organization, by name (`GET /secret-sources`).
 *
 * @returns The query of the sources.
 */
export function useSecretSources(): UseQueryResult<readonly ISecretSourceResource[]> {
  const { client, keyOf } = useSecretsStore();
  return useQuery({
    queryKey: keyOf("sources", "all"),
    queryFn: ({ signal }) =>
      readAllPages(async (after) => {
        const { data } = await client.GET("/api/platform/v1/secret-sources", {
          params: { query: { "page[size]": SECRETS_PAGE_SIZE, ...afterCursor(after) } },
          signal,
        });
        return listPageOf(data);
      }),
  });
}

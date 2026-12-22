import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { SECRETS_PAGE_SIZE } from "../constants/SECRETS_PAGE_SIZE.ts";
import type { ISecretBindingResource } from "../interfaces/ISecretBindingResource.ts";
import { afterCursor } from "../services/afterCursor.ts";
import { listPageOf } from "../services/listPageOf.ts";
import { readAllPages } from "../services/readAllPages.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Which services use a secret, and for what (`GET /secret-bindings`), oldest first.
 *
 * @param reference The reference of the secret.
 * @returns The query of the bindings.
 */
export function useSecretBindings(reference: string): UseQueryResult<readonly ISecretBindingResource[]> {
  const { client, keyOf } = useSecretsStore();
  return useQuery({
    queryKey: keyOf("bindings", reference),
    queryFn: ({ signal }) =>
      readAllPages(async (after) => {
        const { data } = await client.GET("/api/platform/v1/secret-bindings", {
          params: {
            query: { "page[size]": SECRETS_PAGE_SIZE, "filter[reference]": reference, ...afterCursor(after) },
          },
          signal,
        });
        return listPageOf(data);
      }),
  });
}

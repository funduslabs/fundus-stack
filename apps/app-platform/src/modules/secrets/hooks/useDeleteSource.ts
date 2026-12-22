import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import type { ISourceDetail } from "../interfaces/ISourceDetail.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Removes a secret source (`DELETE /secret-sources/{id}` with `If-Match`).
 *
 * @param detail The source.
 * @returns The mutation; `secret_in_use` names the services that still use a secret of it.
 */
export function useDeleteSource(detail: ISourceDetail): UseMutationResult<void, Error, void> {
  const { client } = useSecretsStore();
  return useMutation({
    mutationFn: async () => {
      await client.DELETE("/api/platform/v1/secret-sources/{id}", {
        params: { path: { id: detail.source.id }, header: { "If-Match": detail.etag } },
      });
    },
  });
}

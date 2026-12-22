import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import type { ISecretDetail } from "../interfaces/ISecretDetail.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Deletes a secret (`DELETE /secrets/{id}` with `If-Match`).
 *
 * @param detail The secret.
 * @returns The mutation; `secret_in_use` names the services that still use it.
 */
export function useDeleteSecret(detail: ISecretDetail): UseMutationResult<void, Error, void> {
  const { client } = useSecretsStore();
  return useMutation({
    mutationFn: async () => {
      await client.DELETE("/api/platform/v1/secrets/{id}", {
        params: { path: { id: detail.secret.id }, header: { "If-Match": detail.etag } },
      });
    },
  });
}

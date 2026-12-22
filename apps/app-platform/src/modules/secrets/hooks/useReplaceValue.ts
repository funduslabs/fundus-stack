import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { JSON_API_WRITE } from "../constants/JSON_API_WRITE.ts";
import type { ISecretDetail } from "../interfaces/ISecretDetail.ts";
import { useRefreshSecrets } from "./useRefreshSecrets.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Replaces the value of a secret (`PATCH /secrets/{id}` with `If-Match`).
 *
 * @param detail The secret.
 * @returns The mutation of the new value, which is dropped with the form.
 */
export function useReplaceValue(detail: ISecretDetail): UseMutationResult<void, Error, string> {
  const { client } = useSecretsStore();
  const refresh = useRefreshSecrets();
  const { id } = detail.secret;
  return useMutation({
    mutationFn: async (value) => {
      await client.PATCH("/api/platform/v1/secrets/{id}", {
        params: { path: { id }, header: { "If-Match": detail.etag } },
        headers: JSON_API_WRITE,
        body: { data: { type: "secrets", id, attributes: { value } } },
      });
    },
    // Also after a refusal: another ETag means that somebody else replaced the value meanwhile.
    onSettled: refresh,
    // The cache of mutations must not keep the value.
    gcTime: 0,
  });
}

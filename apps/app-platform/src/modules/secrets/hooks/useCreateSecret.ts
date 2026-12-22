import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { JSON_API_WRITE } from "../constants/JSON_API_WRITE.ts";
import type { INewSecret } from "../interfaces/INewSecret.ts";
import { useRefreshSecrets } from "./useRefreshSecrets.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Creates a secret in a folder (`POST /secret-folders/{id}/secrets`).
 *
 * @returns The mutation; its variables, the value among them, are dropped with the form.
 */
export function useCreateSecret(): UseMutationResult<void, Error, INewSecret> {
  const { client } = useSecretsStore();
  const refresh = useRefreshSecrets();
  return useMutation({
    mutationFn: async ({ folderId, name, value }) => {
      await client.POST("/api/platform/v1/secret-folders/{secretFolderId}/secrets", {
        params: { path: { secretFolderId: folderId } },
        headers: JSON_API_WRITE,
        body: { data: { type: "secrets", attributes: { name, value } } },
      });
    },
    onSuccess: refresh,
    // The cache of mutations must not keep the value.
    gcTime: 0,
  });
}

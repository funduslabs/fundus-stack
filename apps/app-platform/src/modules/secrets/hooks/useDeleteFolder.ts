import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import type { IOpenFolder } from "../interfaces/IOpenFolder.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Deletes a folder (`DELETE /secret-folders/{id}` with `If-Match`).
 *
 * @param open The folder.
 * @returns The mutation; `secret_in_use` names the services that still use a secret in it.
 */
export function useDeleteFolder(open: IOpenFolder): UseMutationResult<void, Error, void> {
  const { client } = useSecretsStore();
  return useMutation({
    mutationFn: async () => {
      await client.DELETE("/api/platform/v1/secret-folders/{id}", {
        params: { path: { id: open.folder?.id ?? "" }, header: { "If-Match": open.etag } },
      });
    },
  });
}

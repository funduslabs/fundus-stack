import { FundusError } from "@fundusstack/platform-sdk/core";
import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import type { INewSecret } from "../interfaces/INewSecret.ts";
import { readSecretFolders } from "../services/readSecretFolders.ts";
import { useSecretStore } from "./useSecretStore.ts";

/**
 * Creates a secret in a folder (`POST /secret-folders/{id}/secrets`) and
 * reads everything about secrets again.
 *
 * @returns The mutation; its variables, the value among them, are dropped with the form.
 */
export function useCreateSecret(): UseMutationResult<void, Error, INewSecret> {
  const { client, keyOf } = useSecretStore();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ path, name, value }) => {
      const { signal } = new AbortController();
      const [folder] = await readSecretFolders({ client, query: { "filter[path]": path }, signal });
      if (folder === undefined) throw new FundusError("not_found", path);
      await client.POST("/api/platform/v1/secret-folders/{secretFolderId}/secrets", {
        params: { path: { secretFolderId: folder.id } },
        headers: { "content-type": "application/vnd.api+json" },
        body: { data: { type: "secrets", attributes: { name, value } } },
      });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keyOf() }),
    // The cache of mutations must not keep the value.
    gcTime: 0,
  });
}

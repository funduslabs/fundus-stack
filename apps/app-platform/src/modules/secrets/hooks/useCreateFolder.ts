import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { useIdempotencyKey } from "../../../hooks/useIdempotencyKey.ts";
import { JSON_API_WRITE } from "../constants/JSON_API_WRITE.ts";
import type { INewFolder } from "../interfaces/INewFolder.ts";
import { useRefreshSecrets } from "./useRefreshSecrets.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Creates a folder in a folder (`POST /secret-folders/{id}/secret-folders`).
 *
 * @returns The mutation.
 */
export function useCreateFolder(): UseMutationResult<void, Error, INewFolder> {
  const { client } = useSecretsStore();
  const refresh = useRefreshSecrets();
  const idempotencyKeyOf = useIdempotencyKey();
  return useMutation({
    mutationFn: async (input) => {
      const { parentId, name, source } = input;
      await client.POST("/api/platform/v1/secret-folders/{secretFolderId}/secret-folders", {
        params: {
          path: { secretFolderId: parentId },
          header: { "Idempotency-Key": idempotencyKeyOf(input) },
        },
        headers: JSON_API_WRITE,
        body: {
          data: {
            type: "secret-folders",
            attributes: { name, ...(source && { sourcePath: source.path }) },
            ...(source && {
              relationships: { source: { data: { type: "secret-sources", id: source.id } } },
            }),
          },
        },
      });
    },
    onSuccess: refresh,
  });
}

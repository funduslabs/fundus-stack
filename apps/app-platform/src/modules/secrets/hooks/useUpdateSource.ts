import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { JSON_API_WRITE } from "../constants/JSON_API_WRITE.ts";
import type { ISourceDetail } from "../interfaces/ISourceDetail.ts";
import type { ISourceDraft } from "../interfaces/ISourceDraft.ts";
import { sourceAttributesOf } from "../services/sourceAttributesOf.ts";
import { useRefreshSecrets } from "./useRefreshSecrets.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Changes a secret source, everything but its slug (`PATCH /secret-sources/{id}`
 * with `If-Match`).
 *
 * @param detail The source.
 * @returns The mutation.
 */
export function useUpdateSource(detail: ISourceDetail): UseMutationResult<void, Error, ISourceDraft> {
  const { client } = useSecretsStore();
  const refresh = useRefreshSecrets();
  const { id } = detail.source;
  return useMutation({
    mutationFn: async (draft) => {
      await client.PATCH("/api/platform/v1/secret-sources/{id}", {
        params: { path: { id }, header: { "If-Match": detail.etag } },
        headers: JSON_API_WRITE,
        body: { data: { type: "secret-sources", id, attributes: sourceAttributesOf(draft) } },
      });
    },
    onSettled: refresh,
  });
}

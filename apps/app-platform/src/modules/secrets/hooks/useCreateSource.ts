import { FundusError } from "@fundusstack/platform-sdk/core";
import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { useIdempotencyKey } from "../../../hooks/useIdempotencyKey.ts";
import { JSON_API_WRITE } from "../constants/JSON_API_WRITE.ts";
import type { ISourceDraft } from "../interfaces/ISourceDraft.ts";
import { sourceAttributesOf } from "../services/sourceAttributesOf.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Registers a secret source (`POST /secret-sources`). The platform asks the
 * source for its status first, so its page knows it already.
 *
 * @returns The mutation; its result is the id of the source.
 */
export function useCreateSource(): UseMutationResult<string, Error, ISourceDraft> {
  const { client, keyOf } = useSecretsStore();
  const queryClient = useQueryClient();
  const idempotencyKeyOf = useIdempotencyKey();
  return useMutation({
    mutationFn: async (draft) => {
      const { data } = await client.POST("/api/platform/v1/secret-sources", {
        params: { header: { "Idempotency-Key": idempotencyKeyOf(draft) } },
        headers: JSON_API_WRITE,
        body: {
          data: { type: "secret-sources", attributes: { slug: draft.slug, ...sourceAttributesOf(draft) } },
        },
      });
      if (data === undefined) throw new FundusError("internal", draft.slug);
      const { id } = data.data;
      await queryClient.invalidateQueries({ queryKey: keyOf("sources", "all") });
      if (data.meta !== undefined) queryClient.setQueryData(keyOf("sources", "state", id), data.meta.state);
      return id;
    },
  });
}

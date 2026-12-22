import { FundusError } from "@fundusstack/core";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import type { ISourceState } from "../interfaces/ISourceState.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/** How long an answer of a source stands when another part of the pages shows it. */
const STATE_STALE_MS = 30_000;

/**
 * Whether a secret source answers (`POST /secret-sources/{id}/test`), asked
 * once when a page shows it and again with "Test connection", never in the
 * background.
 *
 * @param id The id of the source.
 * @returns The query of its state.
 */
export function useSourceState(id: string): UseQueryResult<ISourceState> {
  const { client, keyOf } = useSecretsStore();
  return useQuery({
    queryKey: keyOf("sources", "state", id),
    queryFn: async ({ signal }) => {
      const { data } = await client.POST("/api/platform/v1/secret-sources/{id}/test", {
        params: { path: { id } },
        signal,
      });
      if (data?.meta === undefined) throw new FundusError("not_found", id);
      return data.meta.state;
    },
    staleTime: STATE_STALE_MS,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

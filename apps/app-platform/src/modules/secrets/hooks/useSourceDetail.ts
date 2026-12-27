import { FundusError } from "@fundusstack/platform-sdk/core";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import type { ISourceDetail } from "../interfaces/ISourceDetail.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * One secret source (`GET /secret-sources/{id}`); the source itself is not asked.
 *
 * @param id The id of the source.
 * @returns The query of the source.
 */
export function useSourceDetail(id: string): UseQueryResult<ISourceDetail> {
  const { client, keyOf } = useSecretsStore();
  return useQuery({
    queryKey: keyOf("sources", "get", id),
    queryFn: async ({ signal }) => {
      const { data, response } = await client.GET("/api/platform/v1/secret-sources/{id}", {
        params: { path: { id } },
        signal,
      });
      if (data === undefined) throw new FundusError("not_found", id);
      return { source: data.data, etag: response.headers.get("etag") ?? "" };
    },
  });
}

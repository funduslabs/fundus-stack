import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import type { IEditableResource } from "../interfaces/IEditableResource.ts";
import type { IOrganizationResource } from "../interfaces/IOrganizationResource.ts";
import { retryServerErrors } from "../services/retryServerErrors.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";
import { useHost } from "./useHost.ts";

/**
 * One resource of the organisation API with its `ETag`, which the SDK does
 * not hand out but every `PATCH` and `DELETE` needs. Its query key is below
 * the SDK's, so invalidating `platformQueryKey(scope)` reads it again.
 *
 * @param path The path of the resource below `/api/platform/v1/organization`.
 * @returns The query of the resource and its `ETag`.
 */
export function useOrganizationResource<TAttributes>(
  path: string,
): UseQueryResult<IEditableResource<TAttributes>> {
  const { fetch } = useHost();
  const { client: _client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "organization", path),
    queryFn: async () => {
      const answer = await sendJsonApi<{ data: IOrganizationResource<TAttributes> }>(fetch, {
        method: "GET",
        path,
      });
      if (answer.document === undefined) throw new Error(`GET ${path} returned no document.`);
      return { resource: answer.document.data, etag: answer.etag };
    },
    retry: retryServerErrors,
  });
}

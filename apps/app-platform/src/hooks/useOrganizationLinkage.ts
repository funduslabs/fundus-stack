import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import type { ILinkage } from "../interfaces/ILinkage.ts";
import { readLinkage } from "../services/readLinkage.ts";
import { retryServerErrors } from "../services/retryServerErrors.ts";
import { useHost } from "./useHost.ts";

/**
 * The whole linkage of a relationship (`…/relationships/roles`, `…/permissions`), read page by page.
 *
 * @param path The path of the relationship below `/api/platform/v1/organization`.
 * @returns The query of the linkage.
 */
export function useOrganizationLinkage(path: string): UseQueryResult<readonly ILinkage[]> {
  const { fetch } = useHost();
  const { client: _client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "organization", path),
    queryFn: () => readLinkage(fetch, path),
    retry: retryServerErrors,
  });
}

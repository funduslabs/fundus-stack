import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { type UseQueryResult, useQueries } from "@tanstack/react-query";
import type { ILinkage } from "../interfaces/ILinkage.ts";
import { readLinkage } from "../services/readLinkage.ts";
import { retryServerErrors } from "../services/retryServerErrors.ts";
import { useHost } from "./useHost.ts";

/**
 * The linkage of several relationships, each cached as by `useOrganizationLinkage`.
 *
 * @param paths The paths of the relationships below `/api/platform/v1/organization`.
 * @returns The queries, in the order of the paths.
 */
export function useOrganizationLinkages(
  paths: readonly string[],
): readonly UseQueryResult<readonly ILinkage[]>[] {
  const { fetch } = useHost();
  const { client: _client, ...scope } = usePlatformClient();
  return useQueries({
    queries: paths.map((path) => ({
      queryKey: platformQueryKey(scope, "organization", path),
      queryFn: () => readLinkage(fetch, path),
      retry: retryServerErrors,
    })),
  });
}

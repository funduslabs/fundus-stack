import type { IPermission } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { CATALOGUE_PAGE_SIZE } from "../constants/CATALOGUE_PAGE_SIZE.ts";
import { collectItems } from "../services/collectItems.ts";

/**
 * Every permission the organisation can give, the platform's and those of
 * its products' manifests, with their labels in the user's language
 * (`GET /organization/permissions`). Pickers show all of them at once.
 *
 * @returns The query of the permissions.
 */
export function useAllPermissions(): UseQueryResult<readonly IPermission[]> {
  const { client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "permissions", "all"),
    queryFn: async () =>
      valueOrThrow(await collectItems(client.permissions.list({ pageSize: CATALOGUE_PAGE_SIZE }))),
  });
}

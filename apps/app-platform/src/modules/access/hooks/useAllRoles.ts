import type { IRole } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { CATALOGUE_PAGE_SIZE } from "../../../constants/CATALOGUE_PAGE_SIZE.ts";
import { collectItems } from "../../../services/collectItems.ts";
import { roleRank } from "../services/roleRank.ts";

/**
 * Every role of the organisation, built-in first, then by name (`GET /organization/roles`).
 *
 * @returns The query of the roles.
 */
export function useAllRoles(): UseQueryResult<readonly IRole[]> {
  const { client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "roles", "all"),
    queryFn: async () => {
      const read = await collectItems(client.roles.list({ pageSize: CATALOGUE_PAGE_SIZE, sort: "name" }));
      const roles = valueOrThrow(read);
      return roles.toSorted((left, right) => roleRank(left) - roleRank(right));
    },
  });
}

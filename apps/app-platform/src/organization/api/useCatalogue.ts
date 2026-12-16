import type { IResult } from "@fundusstack/core";
import type { ApiError, Permission, Role } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";

/** The largest page the platform hands out. */
const PAGE_SIZE = 200;

/** The built-in roles, most powerful first. */
const BUILT_IN_ORDER: readonly string[] = ["owner", "admin", "member"];

/** Every item of an async iterable over the pages of a list; a failed page is thrown for the query. */
async function collect<T>(items: AsyncIterable<IResult<T, ApiError>>): Promise<T[]> {
  const all: T[] = [];
  for await (const item of items) all.push(valueOrThrow(item));
  return all;
}

/**
 * Every permission the organisation can give, the platform's and those of
 * its products' manifests, with their labels in the user's language
 * (`GET /organization/permissions`). Pickers show all of them at once.
 */
export function useAllPermissions(): UseQueryResult<readonly Permission[]> {
  const { client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "permissions", "all"),
    queryFn: () => collect(client.permissions.list({ pageSize: PAGE_SIZE })),
  });
}

/** Every role of the organisation, built-in first, then by name (`GET /organization/roles`). */
export function useAllRoles(): UseQueryResult<readonly Role[]> {
  const { client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "roles", "all"),
    queryFn: async () => {
      const roles = await collect(client.roles.list({ pageSize: PAGE_SIZE, sort: "name" }));
      return roles.toSorted((left, right) => rank(left) - rank(right));
    },
  });
}

/** Built-in roles in their order of power, then custom roles. */
function rank(role: Role): number {
  const index = BUILT_IN_ORDER.indexOf(role.builtIn ?? "");
  return index === -1 ? BUILT_IN_ORDER.length : index;
}

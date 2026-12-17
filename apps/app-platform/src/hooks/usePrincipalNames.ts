import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { useQuery } from "@tanstack/react-query";
import type { IPrincipalReference } from "../interfaces/IPrincipalReference.ts";
import { readPrincipalNames } from "../services/readPrincipalNames.ts";

/**
 * The names of users (display name), teams and service accounts, by id,
 * read with `filter[id]` (`GET /organization/users`, `/teams`) and one by
 * one (`GET /organization/service-accounts/{id}`). Principals the user may
 * not see, or that are gone, have no name; the screens show their id.
 *
 * @param principals The principals.
 * @returns Their names by id.
 */
export function usePrincipalNames(principals: readonly IPrincipalReference[]): ReadonlyMap<string, string> {
  const { client, ...scope } = usePlatformClient();
  const ids = (type: IPrincipalReference["type"]): string[] =>
    [...new Set(principals.filter((principal) => principal.type === type).map(({ id }) => id))].toSorted();
  const wanted = { users: ids("users"), teams: ids("teams"), serviceAccounts: ids("service-accounts") };
  const { data } = useQuery({
    queryKey: platformQueryKey(scope, "organization", "names", wanted),
    queryFn: () => readPrincipalNames(client, wanted),
    enabled: principals.length > 0,
  });
  return data ?? new Map();
}

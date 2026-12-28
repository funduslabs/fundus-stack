import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { readPrincipalNames } from "../services/readPrincipalNames.ts";

/**
 * The names of users (display name), teams and service accounts, by id,
 * read with `filter[id]` (`GET /organization/users`, `/teams`) and one by
 * one (`GET /organization/service-accounts/{id}`). Principals the user may
 * not see, or that are gone, have no name; the screens show their id.
 * While a changed list is read, the names read before stay.
 *
 * @param principals The principals.
 * @returns Their names by id.
 */
export function usePrincipalNames(principals: readonly IPrincipalReference[]): ReadonlyMap<string, string> {
  const { client, ...scope } = usePlatformClient();
  const ids = (type: IPrincipalReference["type"]): string[] =>
    [...new Set(principals.filter((principal) => principal.type === type).map(({ id }) => id))].toSorted();
  const wanted = { users: ids("users"), teams: ids("teams"), serviceAccounts: ids("service-accounts") };
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: platformQueryKey(scope, "organization", "names", wanted),
    queryFn: () => readPrincipalNames(client, wanted),
    enabled: principals.length > 0,
    placeholderData: () =>
      knownNamesOf(
        queryClient.getQueriesData({ queryKey: platformQueryKey(scope, "organization", "names") }),
      ),
  });
  return data ?? new Map();
}

/** The names in the cached answers; other answers below the same key are lists of users. */
function knownNamesOf(answers: readonly (readonly [unknown, unknown])[]): Map<string, string> {
  return new Map(answers.flatMap(([, names]) => (names instanceof Map ? [...names] : [])));
}

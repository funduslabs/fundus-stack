import type { PlatformClient } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { useQuery } from "@tanstack/react-query";

/** A user, team or service account by its resource type and id. */
export interface PrincipalReference {
  readonly type: "users" | "teams" | "service-accounts";
  readonly id: string;
}

/** Ids per request, so the query string stays short. */
const IDS_PER_REQUEST = 100;

/**
 * The names of users (display name), teams and service accounts, by id,
 * read with `filter[id]` (`GET /organization/users`, `/teams`) and one by
 * one (`GET /organization/service-accounts/{id}`). Principals the user may not see, or that are gone,
 * have no name; the screens show their id.
 */
export function usePrincipalNames(principals: readonly PrincipalReference[]): ReadonlyMap<string, string> {
  const { client, ...scope } = usePlatformClient();
  const ids = (type: PrincipalReference["type"]) =>
    [...new Set(principals.filter((principal) => principal.type === type).map(({ id }) => id))].toSorted();
  const wanted = { users: ids("users"), teams: ids("teams"), serviceAccounts: ids("service-accounts") };
  const { data } = useQuery({
    queryKey: platformQueryKey(scope, "organization", "names", wanted),
    queryFn: () => readNames(client, wanted),
    enabled: principals.length > 0,
  });
  return data ?? new Map();
}

/** The names of the wanted principals, chunk by chunk. */
async function readNames(
  client: PlatformClient,
  wanted: { users: string[]; teams: string[]; serviceAccounts: string[] },
): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  for (const ids of chunks(wanted.users)) {
    const page = await client.users
      .page({ filter: { id: ids }, pageSize: IDS_PER_REQUEST })
      .then(valueOrThrow);
    for (const user of page.items) names.set(user.id, user.displayName ?? user.email ?? user.id);
  }
  for (const ids of chunks(wanted.teams)) {
    const page = await client.teams
      .page({ filter: { id: ids }, pageSize: IDS_PER_REQUEST })
      .then(valueOrThrow);
    for (const team of page.items) names.set(team.id, team.name ?? team.id);
  }
  // Service accounts have no `filter[id]`; one request each, and one that is gone keeps its id.
  const accounts = await Promise.all(
    wanted.serviceAccounts.map((id) =>
      client.serviceAccounts
        .get(id)
        .then(valueOrThrow)
        .catch(() => undefined),
    ),
  );
  for (const account of accounts) {
    if (account !== undefined) names.set(account.id, account.name ?? account.id);
  }
  return names;
}

/** The ids in chunks of `IDS_PER_REQUEST`. */
function chunks(ids: readonly string[]): string[][] {
  const result: string[][] = [];
  for (let start = 0; start < ids.length; start += IDS_PER_REQUEST) {
    result.push(ids.slice(start, start + IDS_PER_REQUEST));
  }
  return result;
}

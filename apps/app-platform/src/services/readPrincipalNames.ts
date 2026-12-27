import { err } from "@fundusstack/platform-sdk/core";
import type { IPlatformClient } from "@fundusstack/platform-sdk";
import { valueOrThrow } from "@fundusstack/platform-sdk/react";
import { IDS_PER_REQUEST } from "../constants/IDS_PER_REQUEST.ts";
import type { IWantedPrincipals } from "../interfaces/IWantedPrincipals.ts";
import { chunksOf } from "./chunksOf.ts";

/**
 * The names of the wanted principals, chunk by chunk, for the `queryFn` of
 * `usePrincipalNames`: it throws the `FundusError` of a failed page.
 *
 * @param client The client of the platform API.
 * @param wanted The ids by kind.
 * @returns The names by id.
 */
export async function readPrincipalNames(
  client: IPlatformClient,
  wanted: IWantedPrincipals,
): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  for (const ids of chunksOf(wanted.users)) {
    const page = await client.users
      .page({ filter: { id: ids }, pageSize: IDS_PER_REQUEST })
      .then(valueOrThrow);
    for (const user of page.items) names.set(user.id, user.displayName ?? user.email ?? user.id);
  }
  for (const ids of chunksOf(wanted.teams)) {
    const page = await client.teams
      .page({ filter: { id: ids }, pageSize: IDS_PER_REQUEST })
      .then(valueOrThrow);
    for (const team of page.items) names.set(team.id, team.name ?? team.id);
  }
  for (const [id, name] of await readServiceAccountNames(client, wanted.serviceAccounts)) names.set(id, name);
  return names;
}

/** Service accounts have no `filter[id]`: one request each, and one that is gone keeps its id. */
async function readServiceAccountNames(
  client: IPlatformClient,
  ids: readonly string[],
): Promise<[string, string][]> {
  const accounts = await Promise.all(
    ids.map((id) =>
      client.serviceAccounts
        .get(id)
        .catch((error: unknown) => err(error))
        .then((result) => (result.isOk ? result.value : undefined)),
    ),
  );
  return accounts.flatMap((account) =>
    account === undefined ? [] : [[account.id, account.name ?? account.id]],
  );
}

import type { IPlatformClient, IPlatformPage } from "@fundusstack/platform-sdk";
import { valueOrThrow } from "@fundusstack/platform-sdk/react";
import type { IPrincipalCandidate } from "@fundusstack/module-sdk/components";
import type { IReadPrincipalCandidatesArgs } from "../interfaces/IReadPrincipalCandidatesArgs.ts";

/**
 * One page of the principals a picker offers, for a `queryFn`: active users
 * by display name with their email address, teams by name, or active service
 * accounts by name. It throws the `FundusError` of a failed read.
 *
 * @param client The client of the platform API.
 * @param args The kind, the search and the page.
 * @returns The page.
 */
export async function readPrincipalCandidates(
  client: IPlatformClient,
  { type, search, after, signal }: IReadPrincipalCandidatesArgs,
): Promise<IPlatformPage<IPrincipalCandidate>> {
  const filter = search === undefined ? {} : { search };
  const page = { signal, ...(after === undefined ? {} : { after }) };
  if (type === "users") {
    const read = await client.users
      .page({ ...page, filter: { status: ["active"], ...filter }, sort: "displayName" })
      .then(valueOrThrow);
    const items = read.items.map(({ id, displayName, email }) => ({
      type,
      id,
      name: displayName ?? email ?? id,
      detail: email ?? "",
    }));
    return { ...read, items };
  }
  if (type === "teams") {
    const read = await client.teams.page({ ...page, filter, sort: "name" }).then(valueOrThrow);
    const items = read.items.map(({ id, name, description }) => ({
      type,
      id,
      name: name ?? id,
      detail: description ?? "",
    }));
    return { ...read, items };
  }
  const read = await client.serviceAccounts
    .page({ ...page, filter: { status: ["active"], ...filter }, sort: "name" })
    .then(valueOrThrow);
  const items = read.items.map(({ id, name, description }) => ({
    type,
    id,
    name: name ?? id,
    detail: description ?? "",
  }));
  return { ...read, items };
}

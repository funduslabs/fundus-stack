import type { IPlatformPage } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import type { IPrincipalCandidate, IPrincipalReference } from "@fundusstack/module-sdk/components";
import { type InfiniteData, useInfiniteQuery, type UseInfiniteQueryResult } from "@tanstack/react-query";
import { MIN_SEARCH_LENGTH } from "../constants/MIN_SEARCH_LENGTH.ts";
import { readPrincipalCandidates } from "../services/readPrincipalCandidates.ts";

/** The resource of each kind in the query keys of `@fundusstack/platform-sdk/react`. */
const RESOURCES = { users: "users", teams: "teams", "service-accounts": "serviceAccounts" } as const;

/**
 * The principals of one kind that can be chosen, page by page: active
 * users, teams or active service accounts, by name.
 *
 * @param type The kind of principals.
 * @param search The text their names contain; ignored below two characters.
 * @returns The infinite query.
 */
export function usePrincipalCandidates(
  type: IPrincipalReference["type"],
  search: string,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<IPrincipalCandidate>, string | undefined>> {
  const { client, ...scope } = usePlatformClient();
  const text = search.length >= MIN_SEARCH_LENGTH ? search : undefined;
  const firstPage: string | undefined = undefined;
  return useInfiniteQuery({
    queryKey: platformQueryKey(scope, RESOURCES[type], "candidates", text),
    queryFn: ({ pageParam, signal }) =>
      readPrincipalCandidates(client, { type, search: text, after: pageParam, signal }),
    initialPageParam: firstPage,
    getNextPageParam: (page: IPlatformPage<IPrincipalCandidate>) => page.after,
  });
}

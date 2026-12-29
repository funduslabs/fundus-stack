import type { IPlatformPage, ITeam } from "@fundusstack/platform-sdk";
import { useTeams } from "@fundusstack/platform-sdk/react";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { MIN_SEARCH_LENGTH } from "../../../constants/MIN_SEARCH_LENGTH.ts";

/**
 * The top-level teams, or the teams at any depth that match a search of two characters or more.
 *
 * @param search The search, without spaces around it.
 * @param shouldSearchMembers Whether a team also matches by its direct members.
 * @returns The query of the teams.
 */
export function useFoundTeams(
  search: string,
  shouldSearchMembers: boolean,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<ITeam>, string | undefined>> {
  const found = shouldSearchMembers ? { nameOrMember: search } : { search };
  return useTeams({
    filter: search.length >= MIN_SEARCH_LENGTH ? found : { parent: [null] },
    sort: "name",
  });
}

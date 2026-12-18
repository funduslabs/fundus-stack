import type { ISortedListSelection } from "@fundusstack/api-client";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { Team } from "../interfaces/Team.ts";
import type { TeamFilter } from "../interfaces/TeamFilter.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The teams of the organisation, page by page (`GET /organization/teams`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useTeams(
  input?: ISortedListSelection<TeamFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Team>, string | undefined>> {
  return usePlatformList({
    key: ["teams", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.teams.page(pageInput),
  });
}

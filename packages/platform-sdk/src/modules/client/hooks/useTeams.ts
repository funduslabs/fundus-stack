import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { ITeam } from "../interfaces/ITeam.ts";
import type { ITeamFilter } from "../interfaces/ITeamFilter.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The teams of the organisation, page by page (`GET /organization/teams`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useTeams(
  input?: ISortedListSelection<ITeamFilter>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<ITeam>, string | undefined>> {
  return usePlatformList({
    key: ["teams", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.teams.page(pageInput),
  });
}

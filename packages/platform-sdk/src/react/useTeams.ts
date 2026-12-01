import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { SortedListInput } from "../interfaces/SortedListInput.ts";
import type { Team } from "../interfaces/Team.ts";
import type { TeamFilter } from "../interfaces/TeamFilter.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/** The teams of the organisation, page by page (`GET /organization/teams`). */
export function useTeams(
  input?: SortedListInput<TeamFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Team>, string | undefined>> {
  return usePlatformList({
    key: ["teams", "list"],
    input,
    readPage: (client, pageInput) => client.teams.page(pageInput),
  });
}

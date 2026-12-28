import { useTeams } from "@fundusstack/platform-sdk/react";
import { assigneeIconOf } from "../../../services/assigneeIconOf.ts";
import type { ITeamEntries } from "../interfaces/ITeamEntries.ts";
import type { ITeamEntriesArgs } from "../interfaces/ITeamEntriesArgs.ts";
import { teamPathOf } from "../services/teamPathOf.ts";

/**
 * The direct subteams of a team by name. Of a team with very many it has the first; the page of the team lists all.
 *
 * @param args The team and how many subteams it has.
 * @returns The entries.
 */
export function useSubteamEntries({ teamId, count }: ITeamEntriesArgs): ITeamEntries {
  const query = useTeams({ filter: { parent: [teamId] }, sort: "name" });
  const subteams = query.data?.pages.flatMap((page) => page.items) ?? [];
  return {
    entries: subteams.map(({ id, name }) => ({
      id,
      to: teamPathOf(id),
      icon: assigneeIconOf("teams"),
      name: name ?? id,
    })),
    more: query.hasNextPage ? count - subteams.length : 0,
    isLoading: query.isPending,
    error: query.error,
    onRetry: () => void query.refetch(),
  };
}

import type { ITeam } from "@fundusstack/platform-sdk";
import { useTeams } from "@fundusstack/platform-sdk/react";
import { useAllItems } from "../../../hooks/useAllItems.ts";
import type { ITeamAncestry } from "../interfaces/ITeamAncestry.ts";
import { teamAncestryOf } from "../services/teamAncestryOf.ts";

/**
 * A team and every team above it.
 *
 * @param teamId The id of the team.
 * @returns The teams from the top-level team down to the team itself, once all teams are read.
 */
export function useTeamWithAncestry(teamId: string): ITeamAncestry {
  const query = useTeams({ sort: "name", pageSize: 200 });
  const byId = new Map(useAllItems(query).map((team): [string, ITeam] => [team.id, team]));
  const team = byId.get(teamId);
  const isLoading = query.isPending || query.hasNextPage;
  return {
    teams: team === undefined || isLoading ? [] : [...teamAncestryOf(team, byId), team],
    isLoading: isLoading && !query.isError,
    error: query.error,
  };
}

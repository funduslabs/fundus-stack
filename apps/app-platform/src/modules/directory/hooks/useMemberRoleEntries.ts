import type { ITeamMemberRole } from "@fundusstack/platform-sdk";
import { useRoles, useTeams } from "@fundusstack/platform-sdk/react";
import { useAllItems } from "../../../hooks/useAllItems.ts";
import type { ITeamEntries } from "../interfaces/ITeamEntries.ts";
import { memberRoleSourcesOf } from "../services/memberRoleSourcesOf.ts";
import { teamRoleEntriesOf } from "../services/teamRoleEntriesOf.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * The roles of a member by name; one it has only by teams with their names.
 *
 * @param held The roles of the member.
 * @returns The entries.
 */
export function useMemberRoleEntries(held: readonly ITeamMemberRole[]): ITeamEntries {
  const t = useDirectoryText();
  const roles = useRoles({ sort: "name", pageSize: 200 });
  const teams = useTeams({ sort: "name", pageSize: 200 });
  const allRoles = useAllItems(roles);
  const teamNames = new Map(useAllItems(teams).map(({ id, name }): [string, string] => [id, name ?? id]));
  const queries = [roles, teams];
  return {
    entries: teamRoleEntriesOf(allRoles, memberRoleSourcesOf(held, teamNames), (names) =>
      t("teamsInheritedFrom", { teams: names }),
    ),
    more: 0,
    isLoading: queries.some((query) => query.isPending || query.hasNextPage),
    error: roles.error ?? teams.error,
    onRetry: () => {
      for (const query of queries) if (query.isError) void query.refetch();
    },
  };
}

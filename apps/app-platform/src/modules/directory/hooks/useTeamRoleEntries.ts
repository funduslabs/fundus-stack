import { useRoles } from "@fundusstack/platform-sdk/react";
import { useAllItems } from "../../../hooks/useAllItems.ts";
import { useOrganizationLinkages } from "../../../hooks/useOrganizationLinkages.ts";
import { segment } from "../../../services/segment.ts";
import type { ITeamEntries } from "../interfaces/ITeamEntries.ts";
import { inheritedRoleSourcesOf } from "../services/inheritedRoleSourcesOf.ts";
import { teamRoleEntriesOf } from "../services/teamRoleEntriesOf.ts";
import { useDirectoryText } from "./useDirectoryText.ts";
import { useTeamWithAncestry } from "./useTeamWithAncestry.ts";

/**
 * The roles a team confers on its members by name; an inherited one with the teams it comes from
 * (`platform.view_access`).
 *
 * @param teamId The id of the team.
 * @returns The entries.
 */
export function useTeamRoleEntries(teamId: string): ITeamEntries {
  const t = useDirectoryText();
  const ancestry = useTeamWithAncestry(teamId);
  const links = useOrganizationLinkages(
    ancestry.teams.map((team) => `/teams/${segment(team.id)}/relationships/roles`),
  );
  const query = useRoles({ sort: "name", pageSize: 200 });
  const roles = useAllItems(query);
  const own = new Set(links.at(-1)?.data?.map(({ id }) => id));
  const inherited = inheritedRoleSourcesOf(
    ancestry.teams.slice(0, -1).map((team, index) => ({
      teamName: team.name ?? team.id,
      linkage: links[index]?.data ?? [],
    })),
  );
  return {
    entries: teamRoleEntriesOf(roles, { own, inherited }, (teams) => t("teamsInheritedFrom", { teams })),
    more: 0,
    isLoading:
      ancestry.isLoading || query.isPending || query.hasNextPage || links.some((link) => link.isPending),
    error: ancestry.error ?? query.error ?? links.find((link) => link.isError)?.error ?? null,
    onRetry: () => {
      for (const link of links) if (link.isError) void link.refetch();
      if (query.isError) void query.refetch();
    },
  };
}

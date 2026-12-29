import { useOrganizationLinkages } from "../../../hooks/useOrganizationLinkages.ts";
import { segment } from "../../../services/segment.ts";
import type { IInheritedRoles } from "../interfaces/IInheritedRoles.ts";
import { inheritedRoleSourcesOf } from "../services/inheritedRoleSourcesOf.ts";
import { useDirectoryText } from "./useDirectoryText.ts";
import { useRoleOptions } from "./useRoleOptions.ts";
import { useTeamWithAncestry } from "./useTeamWithAncestry.ts";

/**
 * The roles a team below `parentId` inherits: those given to the parent, or to a team above it, including
 * the subteams (`platform.view_access`).
 *
 * @param parentId The id of the parent.
 * @returns The roles with the teams they come from, and the state of the reads.
 */
export function useInheritedRoles(parentId: string): IInheritedRoles {
  const t = useDirectoryText();
  const ancestry = useTeamWithAncestry(parentId);
  const answers = useOrganizationLinkages(
    ancestry.teams.map((team) => `/teams/${segment(team.id)}/relationships/roles`),
  );
  const options = useRoleOptions();
  const sources = inheritedRoleSourcesOf(
    ancestry.teams.map((team, index) => ({
      teamName: team.name ?? team.id,
      linkage: answers[index]?.data ?? [],
    })),
  );
  return {
    roles: [...sources].map(([id, teamNames]) => ({
      value: id,
      label: options.find((option) => option.value === id)?.label ?? id,
      description: t("teamsInheritedFrom", { teams: teamNames.join(", ") }),
    })),
    isLoading: ancestry.isLoading || answers.some((answer) => answer.isPending),
    error: ancestry.error ?? answers.find((answer) => answer.isError)?.error ?? null,
  };
}

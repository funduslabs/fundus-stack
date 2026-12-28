import { useRoles } from "@fundusstack/platform-sdk/react";
import { useAllItems } from "../../../hooks/useAllItems.ts";
import { useOrganizationLinkages } from "../../../hooks/useOrganizationLinkages.ts";
import { segment } from "../../../services/segment.ts";
import type { ITeamPermissions } from "../interfaces/ITeamPermissions.ts";
import { teamPermissionsOf } from "../services/teamPermissionsOf.ts";
import { useTeamWithAncestry } from "./useTeamWithAncestry.ts";

/**
 * The permissions a team confers on its members, inherited ones included (`platform.view_access`).
 *
 * @param teamId The id of the team.
 * @returns The permissions and the state of the reads.
 */
export function useTeamPermissions(teamId: string): ITeamPermissions {
  const ancestry = useTeamWithAncestry(teamId);
  const paths = ancestry.teams.map((team) => `/teams/${segment(team.id)}/relationships`);
  const roleLinks = useOrganizationLinkages(paths.map((path) => `${path}/roles`));
  const permissionLinks = useOrganizationLinkages(paths.map((path) => `${path}/permissions`));
  const query = useRoles({ sort: "name", pageSize: 200 });
  const roles = useAllItems(query);
  const links = [...roleLinks, ...permissionLinks];
  const isLoading =
    ancestry.isLoading || query.isPending || query.hasNextPage || links.some((link) => link.isPending);
  const line = ancestry.teams.map((_team, index) => ({
    roles: roleLinks[index]?.data ?? [],
    permissions: permissionLinks[index]?.data ?? [],
  }));
  return {
    permissionIds: isLoading ? [] : teamPermissionsOf(line, roles),
    isLoading,
    error: ancestry.error ?? query.error ?? links.find((link) => link.isError)?.error ?? null,
    onRetry: () => {
      for (const link of links) if (link.isError) void link.refetch();
      if (query.isError) void query.refetch();
    },
  };
}

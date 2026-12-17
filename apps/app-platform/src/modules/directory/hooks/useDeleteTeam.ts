import type { UseMutationResult } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import { deleteTeam } from "../../../organization/api/organizationWrites.ts";
import type { ITeamVersion } from "../interfaces/ITeamVersion.ts";

/**
 * Deletes a team with `If-Match` and goes back to the teams; the platform
 * refuses a team that still has subteams.
 *
 * @param name The team's name, for the toast.
 * @returns The mutation, which takes the team as read.
 */
export function useDeleteTeam(name: string): UseMutationResult<void, Error, ITeamVersion> {
  const { i18n } = useHost();
  const navigate = useNavigate();
  return useOrganizationWrite({
    changes: CHANGES.teams,
    write: deleteTeam,
    success: () => i18n.t("orgAccess.teams.deleted", { name }),
    done: () => void navigate({ to: "/organization/teams" }),
  });
}

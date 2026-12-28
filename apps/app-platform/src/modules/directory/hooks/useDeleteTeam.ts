import type { UseMutationResult } from "@tanstack/react-query";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import { deleteTeam } from "../services/deleteTeam.ts";
import type { ITeamVersion } from "../interfaces/ITeamVersion.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Deletes a team with `If-Match`; the platform
 * refuses a team that still has subteams.
 *
 * @param name The team's name, for the toast.
 * @param onDeleted Runs once it is deleted, e.g. to leave its page.
 * @returns The mutation, which takes the team as read.
 */
export function useDeleteTeam(
  name: string,
  onDeleted?: () => void,
): UseMutationResult<void, Error, ITeamVersion> {
  const t = useDirectoryText();
  return useOrganizationWrite({
    changes: CHANGES.teams,
    write: deleteTeam,
    success: () => t("teamsDeleted", { name }),
    done: () => onDeleted?.(),
  });
}

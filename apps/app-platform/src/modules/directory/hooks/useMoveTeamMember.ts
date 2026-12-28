import type { UseMutationResult } from "@tanstack/react-query";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import type { IMoveTeamMemberDialogProps } from "../interfaces/IMoveTeamMemberDialogProps.ts";
import type { ITeamReference } from "../interfaces/ITeamReference.ts";
import { moveTeamMembers } from "../services/moveTeamMembers.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Moves a member to another team.
 *
 * @param props The member, the team they leave and how to close the dialog.
 * @returns The mutation, which takes the new team.
 */
export function useMoveTeamMember({
  move,
  onOpenChange,
}: IMoveTeamMemberDialogProps): UseMutationResult<void, Error, ITeamReference> {
  const t = useDirectoryText();
  return useOrganizationWrite({
    changes: CHANGES.members,
    write: (fetch, target: ITeamReference) =>
      moveTeamMembers(fetch, { teamId: move.team.id, targetId: target.id, members: [move.member] }),
    success: (target) => t("membersMoved", { name: move.name, team: target.name }),
    done: () => onOpenChange(false),
  });
}

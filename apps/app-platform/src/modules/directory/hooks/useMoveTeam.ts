import type { UseMutationResult } from "@tanstack/react-query";
import { useState } from "react";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import type { IMoveTeamDialogProps } from "../interfaces/IMoveTeamDialogProps.ts";
import type { ITeamMoveTarget } from "../interfaces/ITeamMoveTarget.ts";
import { updateTeam } from "../services/updateTeam.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Moves a team, against the version the dialog opened with, so a change made meanwhile is refused (`412`).
 *
 * @param props The team as read and how to close the dialog.
 * @returns The mutation, which takes the new place.
 */
export function useMoveTeam(props: IMoveTeamDialogProps): UseMutationResult<void, Error, ITeamMoveTarget> {
  const t = useDirectoryText();
  const [etag] = useState(props.etag);
  const { team } = props;
  return useOrganizationWrite({
    changes: CHANGES.teams,
    write: (fetch, { parentId }: ITeamMoveTarget) =>
      updateTeam(fetch, { ...team, etag, parentId, isMoved: true }),
    success: () => t("teamsMoved", { name: team.name }),
    done: () => props.onOpenChange(false),
  });
}

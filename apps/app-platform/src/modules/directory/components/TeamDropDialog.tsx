import type { JSX } from "react";
import type { ITeamDropDialogProps } from "../interfaces/ITeamDropDialogProps.ts";
import { MoveTeamMemberDialog } from "./MoveTeamMemberDialog.tsx";
import { TeamRowDialog } from "./TeamRowDialog.tsx";

/**
 * The dialog that moves what was dropped in the tree of teams.
 *
 * @param props The team or member, the place it was dropped on and whether the dialog is open.
 * @returns The dialog.
 */
export function TeamDropDialog({ move, ...state }: ITeamDropDialogProps): JSX.Element {
  const { dragged, target } = move;
  if (dragged.kind === "member") {
    return <MoveTeamMemberDialog move={dragged.move} target={target} {...state} />;
  }
  const { id, name = id } = dragged.team;
  return <TeamRowDialog team={{ id, name }} kind="move" target={{ parentId: target?.id }} {...state} />;
}

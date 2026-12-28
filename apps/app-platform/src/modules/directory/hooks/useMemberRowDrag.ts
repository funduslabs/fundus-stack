import { type DragEvent, useContext } from "react";
import type { ITeamMemberMove } from "../interfaces/ITeamMemberMove.ts";
import type { ITeamRowDrag } from "../interfaces/ITeamRowDrag.ts";
import { TeamDragContext } from "../providers/TeamDragContext.ts";

/**
 * Makes the row of a member one to drag onto another team, inside a `TeamDragArea`.
 *
 * @param move The member and their team.
 * @returns The attributes of the row and its state.
 */
export function useMemberRowDrag(move: ITeamMemberMove): ITeamRowDrag {
  const drag = useContext(TeamDragContext);
  if (drag === undefined) return { isDraggable: false, isDragged: false, rowProps: {} };
  const { dragged, start, end } = drag;
  function handleDragStart(event: DragEvent<HTMLDivElement>): void {
    // Not for a link dragged out of a panel of the row, whose events arrive here too.
    if (event.target !== event.currentTarget) return;
    const { dataTransfer } = event;
    dataTransfer.effectAllowed = "move";
    dataTransfer.setData("text/plain", move.name);
    start({ kind: "member", move });
  }
  const isDragged =
    dragged?.kind === "member" &&
    dragged.move.member.id === move.member.id &&
    dragged.move.team.id === move.team.id;
  return {
    isDraggable: true,
    isDragged,
    rowProps: { draggable: true, onDragStart: handleDragStart, onDragEnd: end },
  };
}

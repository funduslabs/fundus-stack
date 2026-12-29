import type { ITeam } from "@fundusstack/platform-sdk";
import { type DragEvent, useContext } from "react";
import type { ITeamRowDrag } from "../interfaces/ITeamRowDrag.ts";
import { TeamDragContext } from "../providers/TeamDragContext.ts";

/**
 * Makes the row of a team one to drag onto another team, inside a `TeamDragArea`.
 *
 * @param team The team of the row.
 * @returns The attributes of the row and its state.
 */
export function useTeamRowDrag(team: ITeam): ITeamRowDrag {
  const drag = useContext(TeamDragContext);
  if (drag === undefined) return { isDraggable: false, isDragged: false, rowProps: {} };
  const { dragged, start, end } = drag;
  function handleDragStart(event: DragEvent<HTMLDivElement>): void {
    // Not for a link dragged out of a panel of the row, whose events arrive here too.
    if (event.target !== event.currentTarget) return;
    const { dataTransfer } = event;
    dataTransfer.effectAllowed = "move";
    dataTransfer.setData("text/plain", team.name ?? team.id);
    start({ kind: "team", team });
  }
  return {
    isDraggable: true,
    isDragged: dragged?.kind === "team" && dragged.team.id === team.id,
    rowProps: { draggable: true, onDragStart: handleDragStart, onDragEnd: end },
  };
}

import type { ITeam } from "@fundusstack/platform-sdk";
import { type DragEvent, useContext, useState } from "react";
import type { ITeamDisclosure } from "../interfaces/ITeamDisclosure.ts";
import type { ITeamItemDrop } from "../interfaces/ITeamItemDrop.ts";
import { TeamDragContext } from "../providers/TeamDragContext.ts";
import { canDropTeam } from "../services/canDropTeam.ts";
import { isWithinElement } from "../services/isWithinElement.ts";
import { useSpringOpen } from "./useSpringOpen.ts";

/**
 * Lets other teams and members be dropped anywhere on a team in the tree, its row as well as its members, inside a
 * `TeamDragArea`. The subteams inside its item take their own drops.
 *
 * @param team The team.
 * @param disclosure Whether what is below the team shows; it opens while something is held over it.
 * @returns The handlers of the item and its state.
 */
export function useTeamItemDrop(team: ITeam, disclosure: ITeamDisclosure): ITeamItemDrop {
  const drag = useContext(TeamDragContext);
  const spring = useSpringOpen(team.id, disclosure);
  const [isOver, setIsOver] = useState(false);
  if (drag === undefined) return { isTarget: false, itemProps: {} };
  const { dragged, drop } = drag;
  function handleDragOver(event: DragEvent<HTMLLIElement>): void {
    spring.handleHold();
    const canDrop = isOwn(event) && canDropTeam(dragged, team, event.currentTarget);
    if (canDrop) event.preventDefault();
    setIsOver(canDrop);
  }
  function handleDragLeave(event: DragEvent<HTMLLIElement>): void {
    if (isWithinElement(event.currentTarget, event.relatedTarget)) return;
    spring.handleLeave();
    setIsOver(false);
  }
  function handleDrop(event: DragEvent<HTMLLIElement>): void {
    spring.handleDrop();
    setIsOver(false);
    if (!isOwn(event)) return;
    event.preventDefault();
    drop({ id: team.id, name: team.name ?? team.id });
  }
  return {
    isTarget: isOver && dragged !== undefined,
    itemProps: { onDragOver: handleDragOver, onDragLeave: handleDragLeave, onDrop: handleDrop },
  };
}

/** Whether the pointer is on the team itself, not on a subteam inside its item. */
function isOwn({ target, currentTarget }: DragEvent<HTMLLIElement>): boolean {
  return target instanceof Element && target.closest("[data-team]") === currentTarget;
}

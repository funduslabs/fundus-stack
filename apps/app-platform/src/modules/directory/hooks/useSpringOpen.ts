import { useContext, useEffect, useRef } from "react";
import { SPRING_OPEN_DELAY } from "../constants/SPRING_OPEN_DELAY.ts";
import type { ISpringOpen } from "../interfaces/ISpringOpen.ts";
import type { ITeamDisclosure } from "../interfaces/ITeamDisclosure.ts";
import { TeamDragContext } from "../providers/TeamDragContext.ts";

/**
 * Opens a closed team when a dragged team or member is held over it for a moment, so that the teams below it can be
 * reached. It closes again once the dragging ends, unless something was dropped in it; not earlier, as the list
 * would move under the pointer.
 *
 * @param teamId The id of the team.
 * @param disclosure Whether what is below the team shows.
 * @returns What to call while something is dragged over the team.
 */
export function useSpringOpen(teamId: string, disclosure: ITeamDisclosure): ISpringOpen {
  const { canToggle, isOpen, toggle } = disclosure;
  const dragged = useContext(TeamDragContext)?.dragged;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hasSprungOpen = useRef(false);
  const isItself = dragged?.kind === "team" && dragged.team.id === teamId;
  function handleLeave(): void {
    clearTimeout(timer.current);
    timer.current = undefined;
  }
  function handleHold(): void {
    if (dragged === undefined || isItself || !canToggle || isOpen || timer.current !== undefined) return;
    timer.current = setTimeout(() => {
      hasSprungOpen.current = true;
      toggle();
    }, SPRING_OPEN_DELAY);
  }
  function handleDrop(): void {
    handleLeave();
    hasSprungOpen.current = false;
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (dragged !== undefined || !hasSprungOpen.current) return;
    hasSprungOpen.current = false;
    if (isOpen) toggle();
  }, [dragged, isOpen, toggle]);
  return { handleHold, handleLeave, handleDrop };
}

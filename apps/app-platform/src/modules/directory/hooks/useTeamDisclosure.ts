import { useState } from "react";
import type { ITeamDisclosure } from "../interfaces/ITeamDisclosure.ts";
import type { ITeamItemProps } from "../interfaces/ITeamItemProps.ts";

/**
 * Whether a team in the tree is open: as the list says, until the viewer opens or closes it.
 *
 * @param props The team and what the list shows of its teams.
 * @returns What is below the team and whether it shows.
 */
export function useTeamDisclosure(props: ITeamItemProps): ITeamDisclosure {
  const { counts } = props.team;
  const [choice, setChoice] = useState<boolean>();
  const hasSubteams = counts?.subteams !== 0;
  const hasMembers = props.shouldShowMembers && counts?.members !== 0;
  const canToggle = props.isExpandable && (hasSubteams || hasMembers);
  const isOpen = canToggle && (choice ?? props.isOpenByDefault);
  return { hasSubteams, hasMembers, canToggle, isOpen, toggle: () => setChoice(!isOpen) };
}

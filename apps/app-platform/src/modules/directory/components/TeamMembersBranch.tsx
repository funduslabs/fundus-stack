import { cn, Expandable } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { TEAM_BRANCH_CLASSES } from "../constants/TEAM_BRANCH_CLASSES.ts";
import type { ITeamItemProps } from "../interfaces/ITeamItemProps.ts";
import { TeamMemberRows } from "./TeamMemberRows.tsx";

/**
 * The members of an open team in the tree. They unfold and fold away as the viewer switches members on and off.
 *
 * @param props The team, the search to mark and whether members show.
 * @returns The rows, or nothing once they are folded away.
 */
export function TeamMembersBranch({
  team,
  search,
  shouldShowMembers,
}: Pick<ITeamItemProps, "team" | "search" | "shouldShowMembers">): JSX.Element {
  const hasMembers = team.counts?.members !== 0;
  return (
    <Expandable
      isOpen={shouldShowMembers && hasMembers}
      className={cn(TEAM_BRANCH_CLASSES, "mt-0 ps-0 pt-1")}
    >
      {hasMembers && <TeamMemberRows team={team} search={search} />}
    </Expandable>
  );
}

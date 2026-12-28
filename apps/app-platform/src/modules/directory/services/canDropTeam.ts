import type { ITeam } from "@fundusstack/platform-sdk";
import type { IDraggedEntry } from "../interfaces/IDraggedEntry.ts";

/**
 * Whether what is dragged can go to a team: a member not to the team they are in, a team not below itself, its own
 * subteams, or the team it is already below.
 *
 * @param dragged The dragged team or member, if any.
 * @param target The team it is held over.
 * @param item The item of that team; subteams are inside the item of the team above them.
 * @returns Whether a drop is possible.
 */
export function canDropTeam(dragged: IDraggedEntry | undefined, target: ITeam, item: Element): boolean {
  if (dragged === undefined) return false;
  if (dragged.kind === "member") return dragged.move.team.id !== target.id;
  const { id, parentId } = dragged.team;
  return parentId !== target.id && item.closest(`[data-team="${id}"]`) === null;
}

import type { ITeam } from "../interfaces/ITeam.ts";
import type { ITeamChanges } from "../interfaces/ITeamChanges.ts";
import type { ITeamAttributes } from "../interfaces/ITeamAttributes.ts";

/** Attributes a team update may set. */
const CHANGEABLE = ["name", "description", "externalId", "managedBy"] as const;

/**
 * The changes of a team update: the attributes and the parent that differ
 * from the stored team.
 *
 * @param team - The team as stored.
 * @param attributes - The attributes of the `PATCH` document.
 * @param parentId - The new parent's id, `null` for a top-level team, or `undefined` to keep it.
 * @returns The changed attributes; empty when nothing differs.
 */
export function teamChangesOf(
  team: ITeam,
  attributes: ITeamAttributes,
  parentId: string | null | undefined,
): ITeamChanges {
  const changes: Record<string, unknown> = {};
  for (const name of CHANGEABLE) {
    const value = attributes[name];
    if (value !== undefined && value !== team[name]) changes[name] = value;
  }
  if (parentId !== undefined && parentId !== team.parentId) changes["parentId"] = parentId;
  return changes;
}

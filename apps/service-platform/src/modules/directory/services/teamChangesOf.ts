import type { Team } from "../interfaces/Team.ts";
import type { TeamChanges } from "../interfaces/TeamChanges.ts";
import type { UpdateTeamInput } from "../interfaces/UpdateTeamInput.ts";

/** The attributes of a team update document. */
type TeamAttributes = UpdateTeamInput["document"]["data"]["attributes"];

/** Attributes a team update may set. */
const CHANGEABLE = ["name", "description", "externalId", "managedBy"] as const;

/**
 * The changes of a team update: the attributes and the parent that differ
 * from the stored team.
 */
export function teamChangesOf(
  team: Team,
  attributes: TeamAttributes,
  parentId: string | null | undefined,
): TeamChanges {
  const changes: Record<string, unknown> = {};
  for (const name of CHANGEABLE) {
    const value = attributes[name];
    if (value !== undefined && value !== team[name]) changes[name] = value;
  }
  if (parentId !== undefined && parentId !== team.parentId) changes["parentId"] = parentId;
  return changes as TeamChanges;
}

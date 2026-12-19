import type { ITeam } from "../interfaces/ITeam.ts";
import type { ITeamChanges } from "../interfaces/ITeamChanges.ts";

/** Attributes the connector of a managed team maintains; `parent` stays editable. */
const MAINTAINED = ["name", "description", "externalId"] as const;

/**
 * The first attribute a change sets that the team's connector maintains,
 * unless the change releases the team (`managedBy: null`).
 */
export function lockedTeamFieldOf(team: ITeam, changes: ITeamChanges): string | undefined {
  if (team.managedBy === null || changes.managedBy === null) return undefined;
  return MAINTAINED.find((name) => changes[name] !== undefined);
}

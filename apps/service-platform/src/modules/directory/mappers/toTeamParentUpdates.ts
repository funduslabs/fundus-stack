import type { RelationshipUpdate } from "../../../shared/clients/spicedb/index.ts";
import type { TeamParentChangeInput } from "../interfaces/TeamParentChangeInput.ts";

/**
 * The SpiceDB changes of a team's parent, both ways: the old `team#parent`
 * and the parent's `team#subteam` deleted, the new ones written. The
 * parent's link lets assignments with subteams reach their members
 * (`team#all_members`).
 */
export function toTeamParentUpdates(input: TeamParentChangeInput): RelationshipUpdate[] {
  const team = { type: "team", id: input.teamId };
  const linksTo = (parentId: string, operation: "touch" | "delete"): RelationshipUpdate[] => {
    const parent = { type: "team", id: parentId };
    return [
      { operation, relationship: { resource: team, relation: "parent", subject: parent } },
      { operation, relationship: { resource: parent, relation: "subteam", subject: team } },
    ];
  };
  return [
    ...(input.from === null ? [] : linksTo(input.from, "delete")),
    ...(input.to === null ? [] : linksTo(input.to, "touch")),
  ];
}

import type { IRelationshipUpdate } from "@fundusstack/authz";
import type { IToTeamParentUpdatesArgs } from "../interfaces/IToTeamParentUpdatesArgs.ts";

/**
 * The SpiceDB changes of a team's parent, both ways: the old `team#parent`
 * and the parent's `team#subteam` deleted, the new ones written. The
 * parent's link lets assignments with subteams reach their members
 * (`team#all_members`).
 */
export function toTeamParentUpdates(input: IToTeamParentUpdatesArgs): IRelationshipUpdate[] {
  const team = { type: "team", id: input.teamId };
  const linksTo = (parentId: string, operation: "touch" | "delete"): IRelationshipUpdate[] => {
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

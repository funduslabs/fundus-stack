import type { RelationshipUpdate } from "../../../shared/clients/spicedb/index.ts";
import type { TeamParentChangeInput } from "../interfaces/TeamParentChangeInput.ts";

/**
 * The SpiceDB changes of a team's parent: the old `team#parent` deleted,
 * the new one written.
 */
export function toTeamParentUpdates(input: TeamParentChangeInput): RelationshipUpdate[] {
  const team = { type: "team", id: input.teamId };
  return [
    ...(input.from === null
      ? []
      : [
          {
            operation: "delete" as const,
            relationship: { resource: team, relation: "parent", subject: { type: "team", id: input.from } },
          },
        ]),
    ...(input.to === null
      ? []
      : [
          {
            operation: "touch" as const,
            relationship: { resource: team, relation: "parent", subject: { type: "team", id: input.to } },
          },
        ]),
  ];
}

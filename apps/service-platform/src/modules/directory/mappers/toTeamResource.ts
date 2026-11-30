import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Team } from "../interfaces/Team.ts";

/**
 * Turns a team into its `teams` resource, with the linkage of its parent
 * and links to its members.
 */
export function toTeamResource(_context: RequestContext, team: Team): JsonApiResource {
  const self = `/api/platform/v1/organization/teams/${team.id}`;
  return {
    type: "teams",
    id: team.id,
    attributes: {
      name: team.name,
      description: team.description,
      externalId: team.externalId,
      managedBy: team.managedBy,
      createdAt: team.createdAt.toISOString(),
      updatedAt: team.updatedAt.toISOString(),
    },
    relationships: {
      parent: { data: team.parentId === null ? null : { type: "teams", id: team.parentId } },
      members: { links: { self: `${self}/relationships/members` } },
    },
    links: { self },
  };
}

import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITeam } from "../interfaces/ITeam.ts";

/**
 * Turns a team into its `teams` resource, with the linkage of its parent
 * and links to its members.
 *
 * @param _context - The request; not used.
 * @param team - The team as stored.
 * @returns The resource.
 */
export function toTeamResource(_context: IRequestContext, team: ITeam): IJsonApiResource {
  const self = `/api/platform/v1/organization/teams/${team.id}`;
  return {
    type: "teams",
    id: team.id,
    attributes: {
      name: team.name,
      description: team.description,
      externalId: team.externalId,
      managedBy: team.managedBy,
      ...(team.counts === undefined ? {} : { counts: team.counts }),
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

import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { IRole } from "../interfaces/IRole.ts";

/**
 * Turns a role into its `roles` resource.
 *
 * @param _context - The request context, unused.
 * @param role - The role with its permissions.
 * @returns The JSON:API resource.
 */
export function toRoleResource(_context: IRequestContext, role: IRole): IJsonApiResource {
  const self = `/api/platform/v1/organization/roles/${role.id}`;
  return {
    type: "roles",
    id: role.id,
    attributes: {
      name: role.name,
      description: role.description,
      builtIn: role.builtIn,
      ...(role.assigneeCounts === undefined ? {} : { assigneeCounts: role.assigneeCounts }),
      createdAt: role.createdAt.toISOString(),
      updatedAt: role.updatedAt.toISOString(),
    },
    relationships: {
      permissions: { data: role.permissionIds.map((id) => ({ type: "permissions", id })) },
      assignees: { links: { related: `${self}/relationships/assignees` } },
    },
    links: { self },
  };
}

import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Role } from "../interfaces/Role.ts";

/**
 * Turns a role into its `roles` resource.
 */
export function toRoleResource(_context: RequestContext, role: Role): JsonApiResource {
  const self = `/api/platform/v1/organization/roles/${role.id}`;
  return {
    type: "roles",
    id: role.id,
    attributes: {
      name: role.name,
      description: role.description,
      builtIn: role.builtIn,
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

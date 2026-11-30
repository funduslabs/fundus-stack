import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { PermissionDefinition } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * Turns a permission of the catalogue into its `permissions` resource.
 * Platform permissions have no product; product permissions link theirs.
 */
export function toPermissionResource(
  _context: RequestContext,
  permission: PermissionDefinition,
): JsonApiResource {
  const self = `/api/platform/v1/organization/permissions/${permission.id}`;
  return {
    type: "permissions",
    id: permission.id,
    attributes: {
      name: permission.name,
      description: permission.description,
      namespace: permission.namespace,
    },
    relationships: {
      product: {
        data: permission.product === undefined ? null : { type: "products", id: permission.product },
      },
      assignees: { links: { related: `${self}/relationships/assignees` } },
    },
    links: { self },
  };
}

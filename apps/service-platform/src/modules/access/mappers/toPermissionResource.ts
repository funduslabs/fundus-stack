import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { PlatformPermissionDefinition } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * Turns a permission of the catalogue into its `permissions` resource.
 * Platform permissions have no product.
 */
export function toPermissionResource(
  _context: RequestContext,
  permission: PlatformPermissionDefinition,
): JsonApiResource {
  const self = `/api/platform/v1/organization/permissions/${permission.id}`;
  return {
    type: "permissions",
    id: permission.id,
    attributes: {
      name: permission.name,
      description: permission.description,
      namespace: permission.id.slice(0, permission.id.indexOf(".")),
    },
    relationships: {
      product: { data: null },
      assignees: { links: { related: `${self}/relationships/assignees` } },
    },
    links: { self },
  };
}

import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IPermissionDefinition } from "../interfaces/IPermissionDefinition.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";

/**
 * Turns a permission of the catalogue into its `permissions` resource.
 * Platform permissions have no product; product permissions link theirs.
 * `isPeopleOnly` tells whether only users may hold it.
 *
 * @param _context - The request context, unused.
 * @param permission - The definition of the permission.
 * @returns The JSON:API resource.
 */
export function toPermissionResource(
  _context: IRequestContext,
  permission: IPermissionDefinition,
): IJsonApiResource {
  const self = `/api/platform/v1/organization/permissions/${permission.id}`;
  return {
    type: "permissions",
    id: permission.id,
    attributes: {
      name: permission.name,
      description: permission.description,
      namespace: permission.namespace,
      isPeopleOnly: permission.isPeopleOnly === true,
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

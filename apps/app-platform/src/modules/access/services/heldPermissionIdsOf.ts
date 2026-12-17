import type { IOrganizationResource } from "../../../interfaces/IOrganizationResource.ts";
import type { IRoleAttributes } from "../interfaces/IRoleAttributes.ts";

/**
 * The ids of the permissions a role confers, from the linkage of its `permissions` relationship.
 *
 * @param role The role as read.
 * @returns The permission ids, none when the API did not include them.
 */
export function heldPermissionIdsOf(role: IOrganizationResource<IRoleAttributes>): readonly string[] {
  const linkage = role.relationships?.["permissions"]?.data;
  return Array.isArray(linkage) ? linkage.map((entry: { id: string }) => entry.id) : [];
}

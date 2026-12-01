import type { RegistryContext } from "../../../shared/products/index.ts";
import type { RoleChanges } from "../interfaces/RoleChanges.ts";
import type { RoleChangesInput } from "../interfaces/RoleChangesInput.ts";
import { catalogPermissionIdsOf } from "./catalogPermissionIdsOf.ts";

/**
 * What an update document changes on a role: attributes that differ, and
 * the permissions `relationships.permissions` adds and removes (it
 * replaces the whole set).
 */
export function roleChangesOf(context: RegistryContext, input: RoleChangesInput): RoleChanges {
  const { role, document } = input;
  const { attributes, relationships } = document.data;
  const linkage = relationships?.permissions;
  const wanted = linkage === undefined ? undefined : catalogPermissionIdsOf(context, linkage.data);
  return {
    ...(attributes?.name === undefined || attributes.name === role.name ? {} : { name: attributes.name }),
    ...(attributes?.description === undefined || attributes.description === role.description
      ? {}
      : { description: attributes.description }),
    added: wanted === undefined ? [] : wanted.filter((id) => !role.permissionIds.includes(id)),
    removed: wanted === undefined ? [] : role.permissionIds.filter((id) => !wanted.includes(id)),
  };
}

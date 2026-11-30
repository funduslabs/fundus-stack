import type { RolesUpdateDocument } from "../../../generated/interfaces/RolesUpdateDocument.ts";
import type { Role } from "../interfaces/Role.ts";
import type { RoleChanges } from "../interfaces/RoleChanges.ts";
import { catalogPermissionIdsOf } from "./catalogPermissionIdsOf.ts";

/**
 * What an update document changes on a role: attributes that differ, and
 * the permissions `relationships.permissions` adds and removes (it
 * replaces the whole set).
 */
export function roleChangesOf(role: Role, document: RolesUpdateDocument): RoleChanges {
  const { attributes, relationships } = document.data;
  const linkage = relationships?.permissions;
  const wanted = linkage === undefined ? undefined : catalogPermissionIdsOf(linkage.data);
  return {
    ...(attributes?.name === undefined || attributes.name === role.name ? {} : { name: attributes.name }),
    ...(attributes?.description === undefined || attributes.description === role.description
      ? {}
      : { description: attributes.description }),
    added: wanted === undefined ? [] : wanted.filter((id) => !role.permissionIds.includes(id)),
    removed: wanted === undefined ? [] : role.permissionIds.filter((id) => !wanted.includes(id)),
  };
}

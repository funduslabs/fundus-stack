import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RoleChanges } from "../interfaces/RoleChanges.ts";
import type { RoleChangesInput } from "../interfaces/RoleChangesInput.ts";
import { catalogPermissionIdsOf } from "./catalogPermissionIdsOf.ts";

/**
 * What an update document changes on a role: attributes that differ, and
 * the permissions `relationships.permissions` adds and removes (it
 * replaces the whole set).
 */
export async function roleChangesOf(context: RequestContext, input: RoleChangesInput): Promise<RoleChanges> {
  const { role, document, transaction } = input;
  const { attributes, relationships } = document.data;
  const linkage = relationships?.permissions;
  const wanted =
    linkage === undefined
      ? undefined
      : await catalogPermissionIdsOf(context, { transaction, entries: linkage.data });
  return {
    ...(attributes?.name === undefined || attributes.name === role.name ? {} : { name: attributes.name }),
    ...(attributes?.description === undefined || attributes.description === role.description
      ? {}
      : { description: attributes.description }),
    added: wanted === undefined ? [] : wanted.filter((id) => !role.permissionIds.includes(id)),
    removed: wanted === undefined ? [] : role.permissionIds.filter((id) => !wanted.includes(id)),
  };
}

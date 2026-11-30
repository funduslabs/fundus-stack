import {
  hasTenantPermission,
  notFoundError,
  type PermissionDefinition,
  findCatalogPermission,
} from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { PermissionIdInput } from "../interfaces/PermissionIdInput.ts";

/**
 * Reads one permission of the catalogue. Members see it; an unknown
 * permission, or a caller who is no member, is `404`.
 */
export async function readPermission(
  context: RequestContext,
  input: PermissionIdInput,
): Promise<PermissionDefinition> {
  const permission = findCatalogPermission(context, input.permissionId);
  const visible = await hasTenantPermission(context, { permission: "member" });
  if (permission === undefined || !visible) throw notFoundError("The permission");
  return permission;
}

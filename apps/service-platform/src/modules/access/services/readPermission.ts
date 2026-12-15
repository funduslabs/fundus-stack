import {
  notFoundError,
  type PermissionDefinition,
  findCatalogPermission,
  assertTenantPermission,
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
  await assertTenantPermission(context, { permission: "platform.view_directory" });
  if (permission === undefined) throw notFoundError("The permission");
  return permission;
}

import {
  notFoundError,
  type PermissionDefinition,
  findCatalogPermission,
  assertTenantPermission,
} from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { PermissionIdInput } from "../interfaces/PermissionIdInput.ts";

/**
 * Reads one permission of the catalogue. Needs
 * `platform.view_directory` (`403`); an unknown permission is `404`.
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

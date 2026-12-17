import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import type { PermissionDefinition } from "../../../shared/authorization/interfaces/PermissionDefinition.ts";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findTenantPermission } from "../../../services/findTenantPermission.ts";
import type { PermissionIdInput } from "../interfaces/PermissionIdInput.ts";

/**
 * Reads one permission of the organization's catalogue. Needs
 * `platform.view_directory` (`403`); an unknown permission, and one of
 * another organization's customer service, is `404`.
 */
export async function readPermission(
  context: RequestContext,
  input: PermissionIdInput,
): Promise<PermissionDefinition> {
  await assertTenantPermission(context, { permission: "platform.view_directory" });
  const permission = await findTenantPermission(context, { permissionId: input.permissionId });
  if (permission === undefined) throw notFoundError("The permission");
  return permission;
}

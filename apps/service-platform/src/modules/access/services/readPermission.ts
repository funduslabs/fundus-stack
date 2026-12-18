import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { PermissionDefinition } from "../../../interfaces/PermissionDefinition.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findTenantPermission } from "../../../services/findTenantPermission.ts";
import type { PermissionIdInput } from "../interfaces/PermissionIdInput.ts";

/**
 * Reads one permission of the organization's catalogue. Needs
 * `platform.view_directory` (`403`); an unknown permission, and one of
 * another organization's customer service, is `404`.
 *
 * @param context - The request.
 * @param input - The permission.
 * @returns The permission, or why it cannot be read.
 */
export async function readPermission(
  context: RequestContext,
  input: PermissionIdInput,
): Promise<IResult<PermissionDefinition, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.view_directory" });
  if (!permitted.isOk) return permitted;
  const permission = await findTenantPermission(context, { permissionId: input.permissionId });
  if (!permission.isOk) return permission;
  return permission.value === undefined ? err(notFoundError("The permission")) : ok(permission.value);
}

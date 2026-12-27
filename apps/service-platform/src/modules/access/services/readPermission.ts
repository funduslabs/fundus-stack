import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IPermissionDefinition } from "../../../interfaces/IPermissionDefinition.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findTenantPermission } from "../../../services/findTenantPermission.ts";
import type { IReadPermissionArgs } from "../interfaces/IReadPermissionArgs.ts";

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
  context: IRequestContext,
  input: IReadPermissionArgs,
): Promise<IResult<IPermissionDefinition, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.view_directory" });
  if (!permitted.isOk) return permitted;
  const permission = await findTenantPermission(context, { permissionId: input.permissionId });
  if (!permission.isOk) return permission;
  return permission.value === undefined ? err(notFoundError("The permission")) : ok(permission.value);
}

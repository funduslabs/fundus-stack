import { toHttpError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { PermissionDefinition } from "../../../interfaces/PermissionDefinition.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findTenantPermission } from "../../../services/findTenantPermission.ts";
import type { PermissionIdInput } from "../interfaces/PermissionIdInput.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one permission of the organization's catalogue. Needs
 * `platform.view_directory` (`403`); an unknown permission, and one of
 * another organization's customer service, is `404`.
 */
export async function readPermission(
  context: RequestContext,
  input: PermissionIdInput,
): Promise<PermissionDefinition> {
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.view_directory" }));
  const permission = orThrowHttpError(
    await findTenantPermission(context, { permissionId: input.permissionId }),
  );
  if (permission === undefined) throw toHttpError(notFoundError("The permission"));
  return permission;
}

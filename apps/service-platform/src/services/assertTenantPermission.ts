import { toHttpError } from "@fundusstack/server";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { hasTenantPermission } from "./hasTenantPermission.ts";
import type { TenantPermissionInput } from "../interfaces/TenantPermissionInput.ts";
import { permissionMissingError } from "../errors/permissionMissingError.ts";

/**
 * Throws `403` `permission_missing` unless the request's principal holds the
 * tenant-wide right: the check of an operation with the permission
 * `<slug>.<name>` (creating a webhook subscription needs
 * `platform.manage_webhooks`), made before its resource is looked up.
 */
export async function assertTenantPermission(
  context: RequestContext,
  input: TenantPermissionInput,
): Promise<void> {
  if (!(await hasTenantPermission(context, input))) throw toHttpError(permissionMissingError());
}

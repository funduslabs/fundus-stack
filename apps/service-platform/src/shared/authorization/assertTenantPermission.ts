import type { RequestContext } from "../interfaces/RequestContext.ts";
import { hasTenantPermission } from "./hasTenantPermission.ts";
import type { TenantPermissionInput } from "./interfaces/TenantPermissionInput.ts";
import { permissionMissingError } from "./permissionMissingError.ts";

/**
 * Throws `403` `permission_missing` unless the request's principal holds the
 * tenant-wide right, for operations on the organization or a collection
 * (creating a webhook subscription needs `platform.manage_webhooks`).
 */
export async function assertTenantPermission(
  context: RequestContext,
  input: TenantPermissionInput,
): Promise<void> {
  if (!(await hasTenantPermission(context, input))) throw permissionMissingError();
}

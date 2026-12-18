import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { hasTenantPermission } from "./hasTenantPermission.ts";
import type { TenantPermissionInput } from "../interfaces/TenantPermissionInput.ts";
import { permissionMissingError } from "../errors/permissionMissingError.ts";

/**
 * Fails with `403` `permission_missing` unless the request's principal holds the
 * tenant-wide right: the check of an operation with the permission
 * `<slug>.<name>` (creating a webhook subscription needs
 * `platform.manage_webhooks`), made before its resource is looked up.
 */
export async function assertTenantPermission(
  context: RequestContext,
  input: TenantPermissionInput,
): Promise<IResult<void, RequestError>> {
  const held = await hasTenantPermission(context, input);
  if (!held.isOk) return held;
  return held.value ? ok(undefined) : err(permissionMissingError());
}

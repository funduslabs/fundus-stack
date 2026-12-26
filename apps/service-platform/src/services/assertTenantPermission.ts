import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { assertPhaseUnchanged } from "./assertPhaseUnchanged.ts";
import { hasTenantPermission } from "./hasTenantPermission.ts";
import type { IRequiredTenantPermission } from "../interfaces/IRequiredTenantPermission.ts";
import { permissionMissingError } from "../errors/permissionMissingError.ts";

/**
 * Fails with `403` `permission_missing` unless the request's principal holds the
 * tenant-wide right: the check of an operation with the permission
 * `<slug>.<name>` (creating a webhook subscription needs
 * `platform.manage_webhooks`), made before its resource is looked up.
 *
 * @param context - The request context with the principal and the tenant.
 * @param input - The permission the operation needs.
 * @returns Nothing when it is held, else `permission_missing` or the error of the check.
 */
export async function assertTenantPermission(
  context: IRequestContext,
  input: IRequiredTenantPermission,
): Promise<IResult<void, IRequestError>> {
  const unchanged = await assertPhaseUnchanged(context);
  if (!unchanged.isOk) return unchanged;
  const held = await hasTenantPermission(context, input);
  if (!held.isOk) return held;
  return held.value ? ok(undefined) : err(permissionMissingError());
}

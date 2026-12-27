import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IInstallationPermission } from "../interfaces/IInstallationPermission.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { hasInstallationPermission } from "./hasInstallationPermission.ts";
import { permissionMissingError } from "../errors/permissionMissingError.ts";

/**
 * Fails with `403` `permission_missing` unless the request's principal holds
 * the permission on the installation, for every operation whose
 * `x-fundus-permission` is `operator` or `demos` (policy 09 § 9.8 (6)).
 *
 * @param context - The request context with the principal to check.
 * @param permission - The permission on the installation.
 * @returns Nothing when the principal holds it, else `permission_missing` or the error of the check.
 */
export async function assertInstallationPermission(
  context: IRequestContext,
  permission: IInstallationPermission,
): Promise<IResult<void, IRequestError>> {
  const held = await hasInstallationPermission(context, permission);
  if (!held.isOk) return held;
  return held.value ? ok(undefined) : err(permissionMissingError());
}

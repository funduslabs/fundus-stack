import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { hasOperatorPermission } from "./hasOperatorPermission.ts";
import { permissionMissingError } from "../errors/permissionMissingError.ts";

/**
 * Fails with `403` `permission_missing` unless the request's principal holds
 * the permission `operator` on the installation, for every operation whose
 * `x-fundus-permission` is `operator` (policy 09 § 9.8 (6)).
 *
 * @param context - The request context with the principal to check.
 * @returns Nothing when the principal is an operator, else `permission_missing` or the error of the check.
 */
export async function assertOperatorPermission(
  context: IRequestContext,
): Promise<IResult<void, IRequestError>> {
  const held = await hasOperatorPermission(context);
  if (!held.isOk) return held;
  return held.value ? ok(undefined) : err(permissionMissingError());
}

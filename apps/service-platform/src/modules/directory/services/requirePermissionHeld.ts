import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRequirePermissionHeldArgs } from "../interfaces/IRequirePermissionHeldArgs.ts";

/**
 * Refuses a part of a request that needs a tenant permission the caller
 * does not hold, such as roles or teams of a new user (`403`
 * `permission_not_held`).
 *
 * @param context - The context of the request.
 * @param input - The permission and the detail of the refusal.
 * @returns Nothing, or why the request is refused.
 */
export async function requirePermissionHeld(
  context: IRequestContext,
  input: IRequirePermissionHeldArgs,
): Promise<IResult<void, IRequestError>> {
  const held = await hasTenantPermission(context, { permission: input.permission });
  if (!held.isOk) return held;
  return held.value ? ok(undefined) : err(permissionNotHeldError(input.detail));
}

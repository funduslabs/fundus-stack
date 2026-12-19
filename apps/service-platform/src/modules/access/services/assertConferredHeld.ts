import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { heldTenantPermissions } from "../../../services/heldTenantPermissions.ts";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import type { ITenantPermission } from "../../../interfaces/ITenantPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IConferredPermissions } from "../interfaces/IConferredPermissions.ts";

/**
 * Refuses with `403` `permission_not_held` unless the caller holds every
 * permission a change confers or touches, and is an owner when it gives
 * or takes the `owner` role: nobody gives more than they have. An owner
 * holds what the owner role confers, products' permissions included
 * whether or not the products are enabled now.
 *
 * @param context - The request.
 * @param input - What the change confers.
 * @returns Nothing, or the refusal.
 */
export async function assertConferredHeld(
  context: IRequestContext,
  input: IConferredPermissions,
): Promise<IResult<void, IRequestError>> {
  const needed: ITenantPermission[] = input.isOwner
    ? ["owner"]
    : [...new Set(input.permissionIds as ITenantPermission[])];
  const held = await heldTenantPermissions(context, { permissions: needed });
  if (!held.isOk) return held;
  const missing = needed.filter((permission) => !held.value.has(permission));
  if (missing.length === 0) return ok(undefined);
  return err(
    permissionNotHeldError(
      missing.includes("owner")
        ? "Only owners give or take the owner role."
        : `You do not hold ${missing.join(", ")}.`,
    ),
  );
}

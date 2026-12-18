import { toHttpError } from "@fundusstack/server";
import { heldTenantPermissions } from "../../../services/heldTenantPermissions.ts";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import type { TenantPermission } from "../../../interfaces/TenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ConferredPermissions } from "../interfaces/ConferredPermissions.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Throws `403` `permission_not_held` unless the caller holds every
 * permission a change confers or touches, and is an owner when it gives
 * or takes the `owner` role: nobody gives more than they have. An owner
 * holds what the owner role confers, products' permissions included
 * whether or not the products are enabled now.
 */
export async function assertConferredHeld(
  context: RequestContext,
  input: ConferredPermissions,
): Promise<void> {
  const needed: TenantPermission[] = input.owner
    ? ["owner"]
    : [...new Set(input.permissionIds as TenantPermission[])];
  const held = orThrowHttpError(await heldTenantPermissions(context, { permissions: needed }));
  const missing = needed.filter((permission) => !held.has(permission));
  if (missing.length === 0) return;
  throw toHttpError(
    permissionNotHeldError(
      missing.includes("owner")
        ? "Only owners give or take the owner role."
        : `You do not hold ${missing.join(", ")}.`,
    ),
  );
}

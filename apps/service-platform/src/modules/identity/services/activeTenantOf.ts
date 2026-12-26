import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { oauthError } from "../../../errors/oauthError.ts";

/**
 * The tenant a JWT is for. A tenant that does not exist and one that is
 * suspended are `invalid_target` with the same description, so a service
 * learns nothing about tenants it does not work for.
 *
 * @param tenantId - The tenant a service named or the subject token carries.
 * @param options - With `beingDeleted`, a tenant that is being deleted counts
 *   too: a service needs a JWT for the platform to confirm the deletion.
 * @returns The active tenant, or with `beingDeleted` the one being deleted; else `invalid_target`.
 */
export async function activeTenantOf(
  tenantId: string,
  options: { readonly isBeingDeleted?: boolean } = {},
): Promise<IResult<ITenant, IRequestError>> {
  const tenant = await findTenantById({ tenantId });
  const isConfirming = options.isBeingDeleted === true && tenant?.status === "being_deleted";
  if (tenant === undefined || (tenant.status !== "active" && !isConfirming)) {
    return err(oauthError("invalid_target", "this product is not enabled for the tenant"));
  }
  return ok(tenant);
}

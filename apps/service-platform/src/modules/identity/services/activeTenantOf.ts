import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import { oauthError } from "../../../errors/oauthError.ts";

/**
 * The tenant a JWT is for. A tenant that does not exist and one that is
 * suspended are `invalid_target` with the same description, so a service
 * learns nothing about tenants it does not work for.
 *
 * @param context - The request.
 * @param tenantId - The tenant a service named or the subject token carries.
 * @param options - With `beingDeleted`, a tenant that is being deleted counts
 *   too: a service needs a JWT for the platform to confirm the deletion.
 * @returns The active tenant, or with `beingDeleted` the one being deleted; else `invalid_target`.
 */
export async function activeTenantOf(
  context: RequestContext,
  tenantId: string,
  options: { readonly beingDeleted?: boolean } = {},
): Promise<IResult<Tenant, RequestError>> {
  const tenant = await findTenantById(context, { tenantId });
  const confirming = options.beingDeleted === true && tenant?.status === "being_deleted";
  if (tenant === undefined || (tenant.status !== "active" && !confirming)) {
    return err(oauthError("invalid_target", "this product is not enabled for the tenant"));
  }
  return ok(tenant);
}

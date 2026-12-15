import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findTenantById, type Tenant } from "../../tenancy/index.ts";
import { oauthError } from "./oauthError.ts";

/**
 * The tenant a JWT is for. A tenant that does not exist and one that is
 * suspended are `invalid_target` with the same description, so a service
 * learns nothing about tenants it does not work for.
 *
 * @param context - The request.
 * @param tenantId - The tenant a service named or the subject token carries.
 * @returns The active tenant.
 */
export async function activeTenantOf(context: RequestContext, tenantId: string): Promise<Tenant> {
  const tenant = await findTenantById(context, { tenantId });
  if (tenant?.status !== "active") {
    throw oauthError("invalid_target", "this product is not enabled for the tenant");
  }
  return tenant;
}

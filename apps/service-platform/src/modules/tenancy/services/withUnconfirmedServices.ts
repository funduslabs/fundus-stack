import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import { unconfirmedServicesOf } from "./unconfirmedServicesOf.ts";

/**
 * The tenant as operators see it: one that is `being_deleted` with the
 * services that have not confirmed yet.
 */
export async function withUnconfirmedServices(context: RequestContext, tenant: Tenant): Promise<Tenant> {
  if (tenant.status !== "being_deleted") return tenant;
  const unconfirmedServices = await withTenantTransaction(context, {
    tenantId: tenant.id,
    work: (transaction) => unconfirmedServicesOf(context, transaction),
  });
  return { ...tenant, unconfirmedServices };
}

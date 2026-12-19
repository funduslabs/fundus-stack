import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { unconfirmedServicesOf } from "./unconfirmedServicesOf.ts";

/**
 * The tenant as operators see it: one that is `being_deleted` with the
 * services that have not confirmed yet.
 */
export async function withUnconfirmedServices(context: IRequestContext, tenant: ITenant): Promise<ITenant> {
  if (tenant.status !== "being_deleted") return tenant;
  const unconfirmedServices = await withTenantTransaction(context, {
    tenantId: tenant.id,
    work: (transaction) => unconfirmedServicesOf(transaction),
  });
  return { ...tenant, unconfirmedServices };
}

import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { unconfirmedServicesOf } from "./unconfirmedServicesOf.ts";

/**
 * A tenant as its resource shows it, read in the transaction that changes
 * it: one that is being deleted with the services that have not confirmed yet.
 *
 * @param transaction - The transaction of the tenant.
 * @param tenant - The stored tenant.
 * @returns The tenant, with `unconfirmedServices` when it is `being_deleted`.
 */
export async function viewOfTenant(transaction: ITenantTransaction, tenant: ITenant): Promise<ITenant> {
  if (tenant.status !== "being_deleted") return tenant;
  return { ...tenant, unconfirmedServices: await unconfirmedServicesOf(transaction) };
}

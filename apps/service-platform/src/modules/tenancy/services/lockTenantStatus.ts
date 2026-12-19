import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { lockTenant } from "../repositories/lockTenant.ts";

/**
 * Locks the transaction's tenant until the transaction ends and tells its
 * status; `undefined` when it does not exist.
 *
 * @param transaction - The transaction of the tenant, which holds the lock.
 * @returns The tenant's status, or `undefined`.
 */
export async function lockTenantStatus(
  transaction: ITenantTransaction,
): Promise<ITenant["status"] | undefined> {
  return (await lockTenant(transaction))?.status;
}

import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { lockTenant } from "../repositories/lockTenant.ts";

/**
 * Locks the transaction's tenant and tells whether background work may still
 * write its data: not when it is gone or being deleted.
 *
 * @param transaction - The transaction of the tenant, which holds the lock.
 * @returns Whether the tenant exists and is not `being_deleted`.
 */
export async function isTenantChangeable(transaction: ITenantTransaction): Promise<boolean> {
  const tenant = await lockTenant(transaction);
  return tenant !== undefined && tenant.status !== "being_deleted";
}

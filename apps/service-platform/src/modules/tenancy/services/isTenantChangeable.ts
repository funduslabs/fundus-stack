import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { lockTenant } from "../repositories/lockTenant.ts";

/**
 * Locks the transaction's tenant and tells whether background work may still
 * write its data: not when it is gone or being deleted.
 */
export async function isTenantChangeable(transaction: TenantTransaction): Promise<boolean> {
  const tenant = await lockTenant(transaction);
  return tenant !== undefined && tenant.status !== "being_deleted";
}

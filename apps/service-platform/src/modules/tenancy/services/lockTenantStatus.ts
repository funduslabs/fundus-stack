import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import { lockTenant } from "../repositories/lockTenant.ts";

/**
 * Locks the transaction's tenant until the transaction ends and tells its
 * status; `undefined` when it does not exist.
 */
export async function lockTenantStatus(
  transaction: TenantTransaction,
): Promise<Tenant["status"] | undefined> {
  return (await lockTenant(transaction))?.status;
}

import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { NewTenant } from "../interfaces/NewTenant.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";

/**
 * Inserts a tenant in the transaction that also writes its first rows.
 * Returns `undefined` when the slug or the address is taken.
 */
export async function insertTenant(
  transaction: TenantTransaction,
  input: NewTenant,
): Promise<Tenant | undefined> {
  const [tenant] = await transaction.database
    .insert(tenancyTenant)
    .values(input)
    .onConflictDoNothing()
    .returning(tenantColumns);
  return tenant;
}

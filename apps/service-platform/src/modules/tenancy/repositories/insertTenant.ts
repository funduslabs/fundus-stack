import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewTenant } from "../interfaces/INewTenant.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";

/**
 * Inserts a tenant in the transaction that also writes its first rows.
 * Returns `undefined` when the slug or the address is taken.
 */
export async function insertTenant(
  transaction: ITenantTransaction,
  input: INewTenant,
): Promise<ITenant | undefined> {
  const [tenant] = await transaction.database
    .insert(tenancyTenant)
    .values(input)
    .onConflictDoNothing()
    .returning(tenantColumns());
  return tenant;
}

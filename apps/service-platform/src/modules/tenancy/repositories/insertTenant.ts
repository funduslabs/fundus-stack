import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewTenant } from "../interfaces/INewTenant.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { databaseClock } from "../../../repositories/databaseClock.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";

/**
 * Inserts a tenant in the transaction that also writes its first rows.
 * Returns `undefined` when the slug or the address is taken. A demo starts
 * without people, and one that nobody fills counts as handed over from now on.
 *
 * @param transaction - The transaction of the new tenant.
 * @param input - The columns of the new tenant, its id included.
 * @returns The stored tenant, or `undefined` on a conflict.
 */
export async function insertTenant(
  transaction: ITenantTransaction,
  input: INewTenant,
): Promise<ITenant | undefined> {
  const [tenant] = await transaction.database
    .insert(tenancyTenant)
    .values({
      ...input,
      ...(input.isDemo === true ? { peopleCount: 0 } : {}),
      ...(input.isDemo === true && input.phase === undefined ? { handedOverAt: databaseClock() } : {}),
    })
    .onConflictDoNothing()
    .returning(tenantColumns());
  return tenant;
}

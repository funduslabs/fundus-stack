import { eq, sql } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";

/**
 * Counts one more person who got an account in the transaction's demo. Only
 * the number is kept, so somebody who was deleted and comes back counts again.
 * A number that is not known stays unknown. The version of the tenant
 * (`updatedAt`) stays, since nobody changed the tenant.
 *
 * @param transaction - The transaction that added the user and holds the lock of the demo (`lockHandedOverDemo`).
 */
export async function countPerson(transaction: ITenantTransaction): Promise<void> {
  await transaction.database
    .update(tenancyTenant)
    .set({ peopleCount: sql`${tenancyTenant.peopleCount} + 1` })
    .where(eq(tenancyTenant.id, transaction.tenantId));
}

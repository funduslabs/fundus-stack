import { and, asc, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * Reads the active customer modules of the transaction's tenant in the order
 * of their registration: `created_at`, then `id`, which is time-ordered.
 */
export async function listActiveCustomerModuleRows(
  transaction: TenantTransaction,
): Promise<CustomerModule[]> {
  return transaction.database
    .select()
    .from(registryCustomerModule)
    .where(
      and(
        eq(registryCustomerModule.tenantId, transaction.tenantId),
        eq(registryCustomerModule.status, "active"),
      ),
    )
    .orderBy(asc(registryCustomerModule.createdAt), asc(registryCustomerModule.id));
}

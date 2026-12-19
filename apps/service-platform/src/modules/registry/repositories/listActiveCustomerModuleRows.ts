import { and, asc, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * Reads the active customer modules of the transaction's tenant in the order
 * of their registration: `created_at`, then `id`, which is time-ordered.
 *
 * @param transaction - The transaction of the tenant whose modules are read.
 * @returns The active customer modules in the order of their registration.
 */
export async function listActiveCustomerModuleRows(
  transaction: ITenantTransaction,
): Promise<ICustomerModule[]> {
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

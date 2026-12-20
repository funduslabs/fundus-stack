import { asc, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * Reads every customer module of the transaction's tenant, active or
 * switched off, in the order of their registration: `created_at`, then `id`,
 * which is time-ordered.
 *
 * @param transaction - The transaction of the tenant whose modules are read.
 * @returns The customer modules in the order of their registration.
 */
export async function listRegisteredCustomerModuleRows(
  transaction: ITenantTransaction,
): Promise<ICustomerModule[]> {
  return transaction.database
    .select()
    .from(registryCustomerModule)
    .where(eq(registryCustomerModule.tenantId, transaction.tenantId))
    .orderBy(asc(registryCustomerModule.createdAt), asc(registryCustomerModule.id));
}

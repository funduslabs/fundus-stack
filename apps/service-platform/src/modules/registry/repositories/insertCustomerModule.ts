import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { NewCustomerModule } from "../interfaces/NewCustomerModule.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * Stores a customer module of the transaction's tenant; `undefined` when
 * the tenant has a module with this slug.
 */
export async function insertCustomerModule(
  transaction: TenantTransaction,
  input: NewCustomerModule,
): Promise<CustomerModule | undefined> {
  const [customerModule] = await transaction.database
    .insert(registryCustomerModule)
    .values({ tenantId: transaction.tenantId, ...input })
    .onConflictDoNothing()
    .returning();
  return customerModule;
}

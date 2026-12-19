import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import type { INewCustomerModule } from "../interfaces/INewCustomerModule.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * Stores a customer module of the transaction's tenant; `undefined` when
 * the tenant has a module with this slug.
 */
export async function insertCustomerModule(
  transaction: ITenantTransaction,
  input: INewCustomerModule,
): Promise<ICustomerModule | undefined> {
  const [customerModule] = await transaction.database
    .insert(registryCustomerModule)
    .values({ tenantId: transaction.tenantId, ...input })
    .onConflictDoNothing()
    .returning();
  return customerModule;
}

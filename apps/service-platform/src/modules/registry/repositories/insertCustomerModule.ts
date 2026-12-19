import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import type { INewCustomerModule } from "../interfaces/INewCustomerModule.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * Stores a customer module of the transaction's tenant; `undefined` when
 * the tenant has a module with this slug.
 *
 * @param transaction - The transaction of the tenant the module is stored for.
 * @param input - The columns of the new customer module.
 * @returns The stored module, or `undefined` when its slug is taken.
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

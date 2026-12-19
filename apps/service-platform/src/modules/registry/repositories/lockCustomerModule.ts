import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import type { ICustomerModuleId } from "../interfaces/ICustomerModuleId.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * Finds a customer module of the transaction's tenant and locks it until
 * the transaction ends, so a change compares and writes the same version.
 *
 * @param transaction - The transaction of the tenant, which holds the lock.
 * @param input - The id of the customer module.
 * @returns The locked module, or `undefined` when the tenant has none with this id.
 */
export async function lockCustomerModule(
  transaction: ITenantTransaction,
  input: ICustomerModuleId,
): Promise<ICustomerModule | undefined> {
  const [customerModule] = await transaction.database
    .select()
    .from(registryCustomerModule)
    .where(
      and(
        eq(registryCustomerModule.tenantId, transaction.tenantId),
        eq(registryCustomerModule.id, input.customerModuleId),
      ),
    )
    .limit(1)
    .for("update");
  return customerModule;
}

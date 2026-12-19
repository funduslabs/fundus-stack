import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerModuleId } from "../interfaces/ICustomerModuleId.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * Deletes a customer module of the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant that owns the module.
 * @param input - The id of the customer module to delete.
 */
export async function deleteCustomerModuleRow(
  transaction: ITenantTransaction,
  input: ICustomerModuleId,
): Promise<void> {
  await transaction.database
    .delete(registryCustomerModule)
    .where(
      and(
        eq(registryCustomerModule.tenantId, transaction.tenantId),
        eq(registryCustomerModule.id, input.customerModuleId),
      ),
    );
}

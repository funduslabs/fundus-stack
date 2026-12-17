import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { CustomerModuleIdInput } from "../interfaces/CustomerModuleIdInput.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * Deletes a customer module of the transaction's tenant.
 */
export async function deleteCustomerModuleRow(
  transaction: TenantTransaction,
  input: CustomerModuleIdInput,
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

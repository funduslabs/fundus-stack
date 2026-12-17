import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { CustomerModuleChangesInput } from "../interfaces/CustomerModuleChangesInput.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * Writes changes to a customer module of the transaction's tenant and sets
 * `updated_at`. Returns the module as stored.
 */
export async function updateCustomerModuleRow(
  transaction: TenantTransaction,
  input: CustomerModuleChangesInput,
): Promise<CustomerModule> {
  const [customerModule] = await transaction.database
    .update(registryCustomerModule)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(
      and(
        eq(registryCustomerModule.tenantId, transaction.tenantId),
        eq(registryCustomerModule.id, input.customerModuleId),
      ),
    )
    .returning();
  if (customerModule === undefined) throw new Error("The customer module was not updated.");
  return customerModule;
}

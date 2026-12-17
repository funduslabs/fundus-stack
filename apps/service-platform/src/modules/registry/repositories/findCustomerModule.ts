import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { CustomerModuleIdInput } from "../interfaces/CustomerModuleIdInput.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * Finds a customer module of the transaction's tenant.
 */
export async function findCustomerModule(
  transaction: TenantTransaction,
  input: CustomerModuleIdInput,
): Promise<CustomerModule | undefined> {
  const [customerModule] = await transaction.database
    .select()
    .from(registryCustomerModule)
    .where(
      and(
        eq(registryCustomerModule.tenantId, transaction.tenantId),
        eq(registryCustomerModule.id, input.customerModuleId),
      ),
    )
    .limit(1);
  return customerModule;
}

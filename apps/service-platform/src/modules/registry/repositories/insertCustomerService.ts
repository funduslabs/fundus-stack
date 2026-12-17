import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { CustomerService } from "../../../interfaces/CustomerService.ts";
import type { NewCustomerService } from "../interfaces/NewCustomerService.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * Stores a customer service of the transaction's tenant; `undefined` when
 * the tenant has a service with this slug.
 */
export async function insertCustomerService(
  transaction: TenantTransaction,
  input: NewCustomerService,
): Promise<CustomerService | undefined> {
  const [customerService] = await transaction.database
    .insert(registryCustomerService)
    .values({ tenantId: transaction.tenantId, ...input })
    .onConflictDoNothing()
    .returning();
  return customerService;
}

import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { CustomerService } from "../../../interfaces/CustomerService.ts";
import type { CustomerServiceIdInput } from "../interfaces/CustomerServiceIdInput.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * Finds a customer service of the transaction's tenant.
 */
export async function findCustomerService(
  transaction: TenantTransaction,
  input: CustomerServiceIdInput,
): Promise<CustomerService | undefined> {
  const [customerService] = await transaction.database
    .select()
    .from(registryCustomerService)
    .where(
      and(
        eq(registryCustomerService.tenantId, transaction.tenantId),
        eq(registryCustomerService.id, input.customerServiceId),
      ),
    )
    .limit(1);
  return customerService;
}

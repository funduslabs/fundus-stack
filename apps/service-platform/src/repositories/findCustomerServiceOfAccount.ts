import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { CustomerService } from "../interfaces/CustomerService.ts";
import type { ServiceAccountIdInput } from "../interfaces/ServiceAccountIdInput.ts";
import { registryCustomerService } from "../tables/registryCustomerService.ts";

/**
 * Finds the customer service of the transaction's tenant that the service
 * account belongs to; an account belongs to at most one.
 */
export async function findCustomerServiceOfAccount(
  transaction: TenantTransaction,
  input: ServiceAccountIdInput,
): Promise<CustomerService | undefined> {
  const [customerService] = await transaction.database
    .select()
    .from(registryCustomerService)
    .where(
      and(
        eq(registryCustomerService.tenantId, transaction.tenantId),
        eq(registryCustomerService.serviceAccountId, input.serviceAccountId),
      ),
    )
    .limit(1);
  return customerService;
}

import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { CustomerService } from "../../../interfaces/CustomerService.ts";
import type { CustomerServiceChangesInput } from "../interfaces/CustomerServiceChangesInput.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * Writes changes to a customer service of the transaction's tenant and sets
 * `updated_at`. Returns the service as stored.
 */
export async function updateCustomerServiceRow(
  transaction: TenantTransaction,
  input: CustomerServiceChangesInput,
): Promise<CustomerService> {
  const [customerService] = await transaction.database
    .update(registryCustomerService)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(
      and(
        eq(registryCustomerService.tenantId, transaction.tenantId),
        eq(registryCustomerService.id, input.customerServiceId),
      ),
    )
    .returning();
  if (customerService === undefined) throw new Error("The customer service was not updated.");
  return customerService;
}

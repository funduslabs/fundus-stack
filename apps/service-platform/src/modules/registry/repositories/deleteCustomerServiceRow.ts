import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { CustomerServiceIdInput } from "../interfaces/CustomerServiceIdInput.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * Deletes a customer service of the transaction's tenant.
 */
export async function deleteCustomerServiceRow(
  transaction: TenantTransaction,
  input: CustomerServiceIdInput,
): Promise<void> {
  await transaction.database
    .delete(registryCustomerService)
    .where(
      and(
        eq(registryCustomerService.tenantId, transaction.tenantId),
        eq(registryCustomerService.id, input.customerServiceId),
      ),
    );
}

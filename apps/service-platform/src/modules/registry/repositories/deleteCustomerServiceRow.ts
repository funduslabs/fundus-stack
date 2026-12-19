import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerServiceId } from "../interfaces/ICustomerServiceId.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * Deletes a customer service of the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant that owns the service.
 * @param input - The id of the customer service to delete.
 */
export async function deleteCustomerServiceRow(
  transaction: ITenantTransaction,
  input: ICustomerServiceId,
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

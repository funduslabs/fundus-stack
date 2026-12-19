import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import type { ICustomerServiceId } from "../interfaces/ICustomerServiceId.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * Finds a customer service of the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant to look in.
 * @param input - The id of the customer service.
 * @returns The customer service, or `undefined` when the tenant has none with this id.
 */
export async function findCustomerService(
  transaction: ITenantTransaction,
  input: ICustomerServiceId,
): Promise<ICustomerService | undefined> {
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

import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import type { INewCustomerService } from "../interfaces/INewCustomerService.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * Stores a customer service of the transaction's tenant; `undefined` when
 * the tenant has a service with this slug.
 *
 * @param transaction - The transaction of the tenant the service is stored for.
 * @param input - The columns of the new customer service.
 * @returns The stored service, or `undefined` when its slug is taken.
 */
export async function insertCustomerService(
  transaction: ITenantTransaction,
  input: INewCustomerService,
): Promise<ICustomerService | undefined> {
  const [customerService] = await transaction.database
    .insert(registryCustomerService)
    .values({ tenantId: transaction.tenantId, ...input })
    .onConflictDoNothing()
    .returning();
  return customerService;
}

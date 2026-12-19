import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import type { INewCustomerService } from "../interfaces/INewCustomerService.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * Stores a customer service of the transaction's tenant; `undefined` when
 * the tenant has a service with this slug.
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

import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import type { ICustomerServiceId } from "../interfaces/ICustomerServiceId.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * Finds a customer service of the transaction's tenant and locks it until
 * the transaction ends, so a change compares and writes the same version.
 *
 * @param transaction - The transaction of the tenant, which holds the lock.
 * @param input - The id of the customer service.
 * @returns The locked service, or `undefined` when the tenant has none with this id.
 */
export async function lockCustomerService(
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
    .limit(1)
    .for("update");
  return customerService;
}

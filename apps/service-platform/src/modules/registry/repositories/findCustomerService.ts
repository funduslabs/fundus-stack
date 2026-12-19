import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import type { ICustomerServiceId } from "../interfaces/ICustomerServiceId.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * Finds a customer service of the transaction's tenant.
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

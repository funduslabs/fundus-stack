import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { ICustomerService } from "../interfaces/ICustomerService.ts";
import type { IServiceAccountId } from "../interfaces/IServiceAccountId.ts";
import { registryCustomerService } from "../tables/registryCustomerService.ts";

/**
 * Finds the customer service of the transaction's tenant that the service
 * account belongs to; an account belongs to at most one.
 *
 * @param transaction - The tenant transaction the registry is read in.
 * @param input - The id of the service account.
 * @returns The customer service, or `undefined` when the account belongs to none.
 */
export async function findCustomerServiceOfAccount(
  transaction: ITenantTransaction,
  input: IServiceAccountId,
): Promise<ICustomerService | undefined> {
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

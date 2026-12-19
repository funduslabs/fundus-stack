import { asc, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { ICustomerService } from "../interfaces/ICustomerService.ts";
import { registryCustomerService } from "../tables/registryCustomerService.ts";

/**
 * Reads every customer service of the transaction's tenant, by slug.
 *
 * @param transaction - The tenant transaction the registry is read in.
 * @returns The customer services, sorted by slug; empty when the tenant has none.
 */
export async function listAllCustomerServiceRows(
  transaction: ITenantTransaction,
): Promise<ICustomerService[]> {
  return transaction.database
    .select()
    .from(registryCustomerService)
    .where(eq(registryCustomerService.tenantId, transaction.tenantId))
    .orderBy(asc(registryCustomerService.slug));
}

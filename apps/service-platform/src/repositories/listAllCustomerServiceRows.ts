import { asc, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { CustomerService } from "../interfaces/CustomerService.ts";
import { registryCustomerService } from "../tables/registryCustomerService.ts";

/**
 * Reads every customer service of the transaction's tenant, by slug.
 */
export async function listAllCustomerServiceRows(transaction: TenantTransaction): Promise<CustomerService[]> {
  return transaction.database
    .select()
    .from(registryCustomerService)
    .where(eq(registryCustomerService.tenantId, transaction.tenantId))
    .orderBy(asc(registryCustomerService.slug));
}

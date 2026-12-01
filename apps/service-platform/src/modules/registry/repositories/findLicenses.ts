import { eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { License } from "../interfaces/License.ts";
import { registryLicense } from "../tables/registryLicense.ts";

/**
 * Reads every license of the transaction's tenant (at most one per product).
 */
export function findLicenses(transaction: TenantTransaction): Promise<License[]> {
  return transaction.database
    .select()
    .from(registryLicense)
    .where(eq(registryLicense.tenantId, transaction.tenantId));
}

import { and, asc, eq, isNotNull } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { CustomerServiceManifest } from "../interfaces/CustomerServiceManifest.ts";
import { registryCustomerService } from "../tables/registryCustomerService.ts";

/**
 * Reads the manifests of the customer services of the transaction's tenant,
 * by slug; a service whose manifest was never fetched has none.
 */
export async function listCustomerServiceManifests(
  transaction: TenantTransaction,
): Promise<CustomerServiceManifest[]> {
  const rows = await transaction.database
    .select({ slug: registryCustomerService.slug, manifest: registryCustomerService.manifest })
    .from(registryCustomerService)
    .where(
      and(
        eq(registryCustomerService.tenantId, transaction.tenantId),
        isNotNull(registryCustomerService.manifest),
      ),
    )
    .orderBy(asc(registryCustomerService.slug));
  return rows.flatMap(({ slug, manifest }) => (manifest === null ? [] : [{ slug, manifest }]));
}

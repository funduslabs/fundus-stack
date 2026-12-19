import { and, asc, eq, isNotNull } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { ICustomerServiceManifest } from "../interfaces/ICustomerServiceManifest.ts";
import { registryCustomerService } from "../tables/registryCustomerService.ts";

/**
 * Reads the manifests of the customer services of the transaction's tenant,
 * by slug; a service whose manifest was never fetched has none.
 *
 * @param transaction - The tenant transaction the registry is read in.
 * @returns The slug and manifest of each service that has one, sorted by slug.
 */
export async function listCustomerServiceManifests(
  transaction: ITenantTransaction,
): Promise<ICustomerServiceManifest[]> {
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

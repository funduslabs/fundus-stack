import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { registryProxyRoute } from "../tables/registryProxyRoute.ts";

/**
 * Deletes every proxy route a service registered in the transaction's tenant.
 *
 * @param transaction - The tenant transaction the routes are deleted in.
 * @param input - The name of the service whose routes go.
 */
export async function deleteProxyRoutesOfService(
  transaction: ITenantTransaction,
  input: { readonly service: string },
): Promise<void> {
  await transaction.database
    .delete(registryProxyRoute)
    .where(
      and(
        eq(registryProxyRoute.tenantId, transaction.tenantId),
        eq(registryProxyRoute.service, input.service),
      ),
    );
}

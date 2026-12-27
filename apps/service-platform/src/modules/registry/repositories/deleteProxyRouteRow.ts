import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { registryProxyRoute } from "../../../tables/registryProxyRoute.ts";

/**
 * Deletes a proxy route of the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant that owns the route.
 * @param input - The id of the proxy route to delete.
 */
export async function deleteProxyRouteRow(
  transaction: ITenantTransaction,
  input: { readonly proxyRouteId: string },
): Promise<void> {
  await transaction.database
    .delete(registryProxyRoute)
    .where(
      and(
        eq(registryProxyRoute.tenantId, transaction.tenantId),
        eq(registryProxyRoute.id, input.proxyRouteId),
      ),
    );
}

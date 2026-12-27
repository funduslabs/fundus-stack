import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IProxyRoute } from "../../../interfaces/IProxyRoute.ts";
import type { INewProxyRoute } from "../interfaces/INewProxyRoute.ts";
import { registryProxyRoute } from "../../../tables/registryProxyRoute.ts";

/**
 * Stores a proxy route of the transaction's tenant; `undefined` when the
 * service has a route to this target there.
 *
 * @param transaction - The transaction of the tenant the route is stored for.
 * @param input - The columns of the new proxy route.
 * @returns The stored route, or `undefined` when the service has a route to the target.
 */
export async function insertProxyRoute(
  transaction: ITenantTransaction,
  input: INewProxyRoute,
): Promise<IProxyRoute | undefined> {
  const [proxyRoute] = await transaction.database
    .insert(registryProxyRoute)
    .values({ tenantId: transaction.tenantId, ...input })
    .onConflictDoNothing()
    .returning();
  return proxyRoute;
}

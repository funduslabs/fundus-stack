import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IProxyRoute } from "../interfaces/IProxyRoute.ts";
import type { IProxyRouteAudience } from "../interfaces/IProxyRouteAudience.ts";
import { registryProxyRoute } from "../tables/registryProxyRoute.ts";

/**
 * Finds the proxy route of a service to a target in the transaction's tenant.
 *
 * @param transaction - The tenant transaction the registry is read in.
 * @param input - The service and the target the route leads to.
 * @returns The route, or `undefined` when the service registered none to the target.
 */
export async function findProxyRouteOfTarget(
  transaction: ITenantTransaction,
  input: IProxyRouteAudience,
): Promise<IProxyRoute | undefined> {
  const [route] = await transaction.database
    .select()
    .from(registryProxyRoute)
    .where(
      and(
        eq(registryProxyRoute.tenantId, transaction.tenantId),
        eq(registryProxyRoute.service, input.service),
        eq(registryProxyRoute.target, input.target),
      ),
    )
    .limit(1);
  return route;
}

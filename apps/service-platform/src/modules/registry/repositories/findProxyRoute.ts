import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IProxyRoute } from "../../../interfaces/IProxyRoute.ts";
import type { IProxyRouteId } from "../interfaces/IProxyRouteId.ts";
import { registryProxyRoute } from "../../../tables/registryProxyRoute.ts";

/**
 * Finds a proxy route of a service in the transaction's tenant; with
 * `isLocked`, locks it until the transaction ends, so a change compares and
 * writes the same version.
 *
 * @param transaction - The transaction of the tenant to look in.
 * @param input - The id of the route, the service it belongs to and whether to lock it.
 * @returns The proxy route, or `undefined` when the service has none with this id.
 */
export async function findProxyRoute(
  transaction: ITenantTransaction,
  input: IProxyRouteId & { readonly isLocked?: boolean },
): Promise<IProxyRoute | undefined> {
  const query = transaction.database
    .select()
    .from(registryProxyRoute)
    .where(
      and(
        eq(registryProxyRoute.tenantId, transaction.tenantId),
        eq(registryProxyRoute.service, input.service),
        eq(registryProxyRoute.id, input.proxyRouteId),
      ),
    )
    .limit(1);
  const [proxyRoute] = input.isLocked === true ? await query.for("update") : await query;
  return proxyRoute;
}

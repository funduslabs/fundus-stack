import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IGatewayRoute } from "../../../interfaces/IGatewayRoute.ts";
import type { IGatewayRouteId } from "../interfaces/IGatewayRouteId.ts";
import { registryGatewayRoute } from "../../../tables/registryGatewayRoute.ts";

/**
 * Finds a gateway route of a service in the transaction's tenant; with
 * `isLocked`, locks it until the transaction ends, so a change compares and
 * writes the same version.
 *
 * @param transaction - The transaction of the tenant to look in.
 * @param input - The id of the route, the service it belongs to and whether to lock it.
 * @returns The gateway route, or `undefined` when the service has none with this id.
 */
export async function findGatewayRoute(
  transaction: ITenantTransaction,
  input: IGatewayRouteId & { readonly isLocked?: boolean },
): Promise<IGatewayRoute | undefined> {
  const query = transaction.database
    .select()
    .from(registryGatewayRoute)
    .where(
      and(
        eq(registryGatewayRoute.tenantId, transaction.tenantId),
        eq(registryGatewayRoute.service, input.service),
        eq(registryGatewayRoute.id, input.gatewayRouteId),
      ),
    )
    .limit(1);
  const [gatewayRoute] = input.isLocked === true ? await query.for("update") : await query;
  return gatewayRoute;
}

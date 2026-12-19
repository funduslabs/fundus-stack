import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IGatewayRoute } from "../interfaces/IGatewayRoute.ts";
import type { IGatewayRouteAudience } from "../interfaces/IGatewayRouteAudience.ts";
import { registryGatewayRoute } from "../tables/registryGatewayRoute.ts";

/**
 * Finds the gateway route of a service to a target in the transaction's tenant.
 *
 * @param transaction - The tenant transaction the registry is read in.
 * @param input - The service and the target the route leads to.
 * @returns The route, or `undefined` when the service registered none to the target.
 */
export async function findGatewayRouteOfTarget(
  transaction: ITenantTransaction,
  input: IGatewayRouteAudience,
): Promise<IGatewayRoute | undefined> {
  const [route] = await transaction.database
    .select()
    .from(registryGatewayRoute)
    .where(
      and(
        eq(registryGatewayRoute.tenantId, transaction.tenantId),
        eq(registryGatewayRoute.service, input.service),
        eq(registryGatewayRoute.target, input.target),
      ),
    )
    .limit(1);
  return route;
}

import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { GatewayRoute } from "../interfaces/GatewayRoute.ts";
import type { GatewayRouteAudience } from "../interfaces/GatewayRouteAudience.ts";
import { registryGatewayRoute } from "../tables/registryGatewayRoute.ts";

/**
 * Finds the gateway route of a service to a target in the transaction's tenant.
 */
export async function findGatewayRouteOfTarget(
  transaction: TenantTransaction,
  input: GatewayRouteAudience,
): Promise<GatewayRoute | undefined> {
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

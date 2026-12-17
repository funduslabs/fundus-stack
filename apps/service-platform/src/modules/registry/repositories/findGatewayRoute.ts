import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import type { GatewayRouteIdInput } from "../interfaces/GatewayRouteIdInput.ts";
import { registryGatewayRoute } from "../../../tables/registryGatewayRoute.ts";

/**
 * Finds a gateway route of a service in the transaction's tenant; with
 * `isLocked`, locks it until the transaction ends, so a change compares and
 * writes the same version.
 */
export async function findGatewayRoute(
  transaction: TenantTransaction,
  input: GatewayRouteIdInput & { readonly isLocked?: boolean },
): Promise<GatewayRoute | undefined> {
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

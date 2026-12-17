import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import type { NewGatewayRoute } from "../interfaces/NewGatewayRoute.ts";
import { registryGatewayRoute } from "../../../tables/registryGatewayRoute.ts";

/**
 * Stores a gateway route of the transaction's tenant; `undefined` when the
 * service has a route to this target there.
 */
export async function insertGatewayRoute(
  transaction: TenantTransaction,
  input: NewGatewayRoute,
): Promise<GatewayRoute | undefined> {
  const [gatewayRoute] = await transaction.database
    .insert(registryGatewayRoute)
    .values({ tenantId: transaction.tenantId, ...input })
    .onConflictDoNothing()
    .returning();
  return gatewayRoute;
}

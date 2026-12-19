import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IGatewayRoute } from "../../../interfaces/IGatewayRoute.ts";
import type { INewGatewayRoute } from "../interfaces/INewGatewayRoute.ts";
import { registryGatewayRoute } from "../../../tables/registryGatewayRoute.ts";

/**
 * Stores a gateway route of the transaction's tenant; `undefined` when the
 * service has a route to this target there.
 */
export async function insertGatewayRoute(
  transaction: ITenantTransaction,
  input: INewGatewayRoute,
): Promise<IGatewayRoute | undefined> {
  const [gatewayRoute] = await transaction.database
    .insert(registryGatewayRoute)
    .values({ tenantId: transaction.tenantId, ...input })
    .onConflictDoNothing()
    .returning();
  return gatewayRoute;
}

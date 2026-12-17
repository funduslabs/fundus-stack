import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import type { GatewayRouteChanges } from "../interfaces/GatewayRouteChanges.ts";
import { registryGatewayRoute } from "../../../tables/registryGatewayRoute.ts";

/**
 * Writes changes to a gateway route of the transaction's tenant and sets
 * `updated_at`. Returns the route as stored.
 */
export async function updateGatewayRouteRow(
  transaction: TenantTransaction,
  input: { readonly gatewayRouteId: string; readonly changes: GatewayRouteChanges },
): Promise<GatewayRoute> {
  const [gatewayRoute] = await transaction.database
    .update(registryGatewayRoute)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(
      and(
        eq(registryGatewayRoute.tenantId, transaction.tenantId),
        eq(registryGatewayRoute.id, input.gatewayRouteId),
      ),
    )
    .returning();
  if (gatewayRoute === undefined) throw new Error("The gateway route was not updated.");
  return gatewayRoute;
}

import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { registryGatewayRoute } from "../../../tables/registryGatewayRoute.ts";

/**
 * Deletes a gateway route of the transaction's tenant.
 */
export async function deleteGatewayRouteRow(
  transaction: ITenantTransaction,
  input: { readonly gatewayRouteId: string },
): Promise<void> {
  await transaction.database
    .delete(registryGatewayRoute)
    .where(
      and(
        eq(registryGatewayRoute.tenantId, transaction.tenantId),
        eq(registryGatewayRoute.id, input.gatewayRouteId),
      ),
    );
}

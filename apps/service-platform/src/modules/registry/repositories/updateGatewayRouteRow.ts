import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import { internalError } from "../../../services/internalError.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import type { GatewayRouteChanges } from "../interfaces/GatewayRouteChanges.ts";
import { registryGatewayRoute } from "../../../tables/registryGatewayRoute.ts";

/**
 * Writes changes to a gateway route of the transaction's tenant and sets
 * `updated_at`. Returns the route as stored; a row that is
 * gone is `500` `internal`, as the caller locked it before.
 */
export async function updateGatewayRouteRow(
  transaction: TenantTransaction,
  input: { readonly gatewayRouteId: string; readonly changes: GatewayRouteChanges },
): Promise<IResult<GatewayRoute, IRequestError>> {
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
  return gatewayRoute === undefined
    ? err(internalError("The gateway route was not updated."))
    : ok(gatewayRoute);
}

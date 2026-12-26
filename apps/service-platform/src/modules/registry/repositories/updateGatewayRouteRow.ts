import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import { internalError } from "../../../services/internalError.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IGatewayRoute } from "../../../interfaces/IGatewayRoute.ts";
import type { IGatewayRouteChanges } from "../interfaces/IGatewayRouteChanges.ts";
import { registryGatewayRoute } from "../../../tables/registryGatewayRoute.ts";

/**
 * Writes changes to a gateway route of the transaction's tenant and sets
 * `updated_at`. Returns the route as stored; a row that is
 * gone is `500` `internal`, as the caller locked it before.
 *
 * @param transaction - The transaction of the tenant that owns the route.
 * @param input - The id of the gateway route and the columns to set.
 * @returns The route as stored, or `internal` when its row is gone.
 */
export async function updateGatewayRouteRow(
  transaction: ITenantTransaction,
  input: { readonly gatewayRouteId: string; readonly changes: IGatewayRouteChanges },
): Promise<IResult<IGatewayRoute, IRequestError>> {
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

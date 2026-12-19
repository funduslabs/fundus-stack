import { and, eq } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IGatewayRoute } from "../../../interfaces/IGatewayRoute.ts";
import type { IGatewayRouteListQuery } from "../interfaces/IGatewayRouteListQuery.ts";
import { registryGatewayRoute } from "../../../tables/registryGatewayRoute.ts";
import { gatewayRouteSortColumns } from "./gatewayRouteSortColumns.ts";

/**
 * Reads the gateway routes of a service in the transaction's tenant, in the
 * sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The service, sort order, cursor and page size.
 * @returns At most `limit` gateway routes.
 */
export async function listGatewayRouteRows(
  transaction: ITenantTransaction,
  input: IGatewayRouteListQuery,
): Promise<IGatewayRoute[]> {
  const { after, orderBy } = sortConditionsOf(input, gatewayRouteSortColumns(), ["createdAt"]);
  return transaction.database
    .select()
    .from(registryGatewayRoute)
    .where(
      and(
        eq(registryGatewayRoute.tenantId, transaction.tenantId),
        eq(registryGatewayRoute.service, input.service),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

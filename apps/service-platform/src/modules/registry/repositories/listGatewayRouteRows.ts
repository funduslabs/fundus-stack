import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../shared/database/keysetCondition.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import type { GatewayRouteListQuery } from "../interfaces/GatewayRouteListQuery.ts";
import { registryGatewayRoute } from "../../../tables/registryGatewayRoute.ts";
import { gatewayRouteSortColumns } from "./gatewayRouteSortColumns.ts";

/**
 * Reads the gateway routes of a service in the transaction's tenant, in the
 * sort order, starting after the cursor (keyset pagination).
 */
export async function listGatewayRouteRows(
  transaction: TenantTransaction,
  input: GatewayRouteListQuery,
): Promise<GatewayRoute[]> {
  const columns = input.sort.map((field) => gatewayRouteSortColumns[field.field] as SQL);
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: columns[index] as SQL,
            direction: field.direction,
            value:
              field.field === "createdAt"
                ? sql`${input.cursor?.[index]}::timestamptz`
                : input.cursor?.[index],
          })),
        );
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
    .orderBy(
      ...input.sort.map((field, index) =>
        (field.direction === "ascending" ? asc : desc)(columns[index] as SQL),
      ),
    )
    .limit(input.limit);
}

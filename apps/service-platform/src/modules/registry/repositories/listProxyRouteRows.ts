import { and, eq } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IProxyRoute } from "../../../interfaces/IProxyRoute.ts";
import type { IProxyRouteListQuery } from "../interfaces/IProxyRouteListQuery.ts";
import { registryProxyRoute } from "../../../tables/registryProxyRoute.ts";
import { proxyRouteSortColumns } from "./proxyRouteSortColumns.ts";

/**
 * Reads the proxy routes of a service in the transaction's tenant, in the
 * sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The service, sort order, cursor and page size.
 * @returns At most `limit` proxy routes.
 */
export async function listProxyRouteRows(
  transaction: ITenantTransaction,
  input: IProxyRouteListQuery,
): Promise<IProxyRoute[]> {
  const { after, orderBy } = sortConditionsOf(input, proxyRouteSortColumns(), ["createdAt"]);
  return transaction.database
    .select()
    .from(registryProxyRoute)
    .where(
      and(
        eq(registryProxyRoute.tenantId, transaction.tenantId),
        eq(registryProxyRoute.service, input.service),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

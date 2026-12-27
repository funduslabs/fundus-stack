import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import { internalError } from "../../../services/internalError.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IProxyRoute } from "../../../interfaces/IProxyRoute.ts";
import type { IProxyRouteChanges } from "../interfaces/IProxyRouteChanges.ts";
import { registryProxyRoute } from "../../../tables/registryProxyRoute.ts";

/**
 * Writes changes to a proxy route of the transaction's tenant and sets
 * `updated_at`. Returns the route as stored; a row that is
 * gone is `500` `internal`, as the caller locked it before.
 *
 * @param transaction - The transaction of the tenant that owns the route.
 * @param input - The id of the proxy route and the columns to set.
 * @returns The route as stored, or `internal` when its row is gone.
 */
export async function updateProxyRouteRow(
  transaction: ITenantTransaction,
  input: { readonly proxyRouteId: string; readonly changes: IProxyRouteChanges },
): Promise<IResult<IProxyRoute, IRequestError>> {
  const [proxyRoute] = await transaction.database
    .update(registryProxyRoute)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(
      and(
        eq(registryProxyRoute.tenantId, transaction.tenantId),
        eq(registryProxyRoute.id, input.proxyRouteId),
      ),
    )
    .returning();
  return proxyRoute === undefined ? err(internalError("The proxy route was not updated.")) : ok(proxyRoute);
}

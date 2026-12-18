import type { ListPage } from "@fundusstack/server";
import { readListPage } from "../../../services/readListPage.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import type { ListGatewayRoutesQuery } from "../interfaces/ListGatewayRoutesQuery.ts";
import { gatewayRouteSortValueOf } from "./gatewayRouteSortValueOf.ts";
import { listGatewayRouteRows } from "../repositories/listGatewayRouteRows.ts";
import { routingServiceOf } from "./routingServiceOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the gateway routes the calling service registered in the
 * organization, sorted and paged; by default by target. Only with the
 * credential of a service (`routingServiceOf`, else `403`); the routes of
 * other services are not listed.
 */
export async function listGatewayRoutes(
  context: RequestContext,
  query: ListGatewayRoutesQuery,
): Promise<ListPage<GatewayRoute>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const service = routingServiceOf(context);
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["target", "createdAt"],
        defaultSort: [{ field: "target", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) => listGatewayRouteRows(transaction, { service, ...request }),
        valueOf: gatewayRouteSortValueOf,
      }),
  });
}

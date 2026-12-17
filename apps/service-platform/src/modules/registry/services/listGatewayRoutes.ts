import type { ListPage } from "@fundusstack/server";
import { readListPage } from "../../../http/serverReaders.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import type { ListGatewayRoutesQuery } from "../interfaces/ListGatewayRoutesQuery.ts";
import { gatewayRouteSortValueOf } from "../mappers/gatewayRouteSortValueOf.ts";
import { listGatewayRouteRows } from "../repositories/listGatewayRouteRows.ts";
import { routingServiceOf } from "./routingServiceOf.ts";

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
  const tenantId = requestTenantOf(context).id;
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

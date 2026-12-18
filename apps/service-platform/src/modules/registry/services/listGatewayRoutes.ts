import type { IResult } from "@fundusstack/core";
import { type IListPage, readListPage, type IRequestError } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { GatewayRoute } from "../../../interfaces/GatewayRoute.ts";
import type { ListGatewayRoutesQuery } from "../interfaces/ListGatewayRoutesQuery.ts";
import { gatewayRouteSortValueOf } from "./gatewayRouteSortValueOf.ts";
import { listGatewayRouteRows } from "../repositories/listGatewayRouteRows.ts";
import { routingServiceOf } from "./routingServiceOf.ts";

/**
 * Lists the gateway routes the calling service registered in the
 * organization, sorted and paged; by default by target. Only with the
 * credential of a service (`routingServiceOf`, else `403`); the routes of
 * other services are not listed.
 *
 * @param context - The request context.
 * @param query - The sort and the page.
 * @returns The page, or why the list was refused.
 */
export async function listGatewayRoutes(
  context: RequestContext,
  query: ListGatewayRoutesQuery,
): Promise<IResult<IListPage<GatewayRoute>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const service = routingServiceOf(context);
  if (!service.isOk) return service;
  return withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      readListPage({
        query,
        sortable: ["target", "createdAt"],
        defaultSort: [{ field: "target", direction: "ascending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) =>
          listGatewayRouteRows(transaction, { service: service.value, ...request }),
        valueOf: gatewayRouteSortValueOf,
      }),
  });
}

import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IListPage, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IGatewayRoute } from "../../../interfaces/IGatewayRoute.ts";
import type { IListGatewayRoutesQuery } from "../interfaces/IListGatewayRoutesQuery.ts";
import { gatewayRouteSortValueOf } from "./gatewayRouteSortValueOf.ts";
import { listGatewayRouteRows } from "../repositories/listGatewayRouteRows.ts";
import { callingServiceOf } from "./callingServiceOf.ts";

/**
 * Lists the gateway routes the calling service registered in the
 * organization, sorted and paged; by default by target. Only with the
 * credential of a service (`callingServiceOf`, else `403`); the routes of
 * other services are not listed.
 *
 * @param context - The request context.
 * @param query - The sort and the page.
 * @returns The page, or why the list was refused.
 */
export async function listGatewayRoutes(
  context: IRequestContext,
  query: IListGatewayRoutesQuery,
): Promise<IResult<IListPage<IGatewayRoute>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const service = callingServiceOf(context);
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

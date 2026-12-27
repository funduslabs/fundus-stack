import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IListPage, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IProxyRoute } from "../../../interfaces/IProxyRoute.ts";
import type { IListProxyRoutesQuery } from "../interfaces/IListProxyRoutesQuery.ts";
import { proxyRouteSortValueOf } from "./proxyRouteSortValueOf.ts";
import { listProxyRouteRows } from "../repositories/listProxyRouteRows.ts";
import { callingServiceOf } from "./callingServiceOf.ts";

/**
 * Lists the proxy routes the calling service registered in the
 * organization, sorted and paged; by default by target. Only with the
 * credential of a service (`callingServiceOf`, else `403`); the routes of
 * other services are not listed.
 *
 * @param context - The request context.
 * @param query - The sort and the page.
 * @returns The page, or why the list was refused.
 */
export async function listProxyRoutes(
  context: IRequestContext,
  query: IListProxyRoutesQuery,
): Promise<IResult<IListPage<IProxyRoute>, IRequestError>> {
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
        readRows: async (request) => listProxyRouteRows(transaction, { service: service.value, ...request }),
        valueOf: proxyRouteSortValueOf,
      }),
  });
}

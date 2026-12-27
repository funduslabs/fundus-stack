import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IListPage, parseFilters, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListTenantsInput } from "../interfaces/IListTenantsInput.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { tenantSortValueOf } from "./tenantSortValueOf.ts";
import { listTenantRows } from "../repositories/listTenantRows.ts";
import { withUnconfirmedServices } from "./withUnconfirmedServices.ts";

/**
 * Lists tenants with the filters, sort and cursor pagination of
 * `GET /tenants`; by default oldest first.
 *
 * @param context - The request context.
 * @param query - The query of the request.
 * @returns The page, or the `400` of an invalid sort or cursor.
 */
export async function listTenants(
  context: IRequestContext,
  query: IListTenantsInput,
): Promise<IResult<IListPage<ITenant>, IRequestError>> {
  const filters = parseFilters(query);
  const isDemo = query["filter[isDemo]"];
  const page = await readListPage({
    query,
    sortable: ["name", "createdAt"],
    defaultSort: [{ field: "createdAt", direction: "ascending" }],
    timestampFields: ["createdAt"],
    readRows: (request) =>
      listTenantRows({
        statuses: filters["status"] ?? [],
        slugs: filters["slug"] ?? [],
        ...(isDemo === undefined ? {} : { isDemo }),
        ...(filters["search"] === undefined ? {} : { search: filters["search"].join(",") }),
        ...request,
      }),
    valueOf: tenantSortValueOf,
  });
  if (!page.isOk) return page;
  const rows = await Promise.all(page.value.rows.map((tenant) => withUnconfirmedServices(context, tenant)));
  return ok({ ...page.value, rows });
}

import { type IResult, ok } from "@fundusstack/core";
import { type ListPage, parseFilters, readListPage, type RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListTenantsInput } from "../interfaces/ListTenantsInput.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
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
  context: RequestContext,
  query: ListTenantsInput,
): Promise<IResult<ListPage<Tenant>, RequestError>> {
  const filters = parseFilters(query);
  const page = await readListPage({
    query,
    sortable: ["name", "createdAt"],
    defaultSort: [{ field: "createdAt", direction: "ascending" }],
    timestampFields: ["createdAt"],
    readRows: (request) =>
      listTenantRows(context, {
        statuses: filters["status"] ?? [],
        slugs: filters["slug"] ?? [],
        ...(filters["search"] === undefined ? {} : { search: filters["search"].join(",") }),
        ...request,
      }),
    valueOf: tenantSortValueOf,
  });
  if (!page.isOk) return page;
  const rows = await Promise.all(page.value.rows.map((tenant) => withUnconfirmedServices(context, tenant)));
  return ok({ ...page.value, rows });
}

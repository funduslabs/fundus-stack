import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListTenantsInput } from "../interfaces/ListTenantsInput.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import { tenantSortValueOf } from "../mappers/tenantSortValueOf.ts";
import { listTenantRows } from "../repositories/listTenantRows.ts";

/**
 * Lists tenants with the filters, sort and cursor pagination of
 * `GET /tenants`; by default oldest first.
 */
export async function listTenants(
  context: RequestContext,
  query: ListTenantsInput,
): Promise<ListPage<Tenant>> {
  const filters = parseFilters(query);
  return readListPage({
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
}

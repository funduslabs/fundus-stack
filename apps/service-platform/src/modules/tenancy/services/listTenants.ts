import { parseFilters } from "@fundusstack/server";
import { readListPage } from "../../../http/serverReaders.ts";
import type { ListPage } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListTenantsInput } from "../interfaces/ListTenantsInput.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import { tenantSortValueOf } from "../mappers/tenantSortValueOf.ts";
import { listTenantRows } from "../repositories/listTenantRows.ts";
import { withUnconfirmedServices } from "./withUnconfirmedServices.ts";

/**
 * Lists tenants with the filters, sort and cursor pagination of
 * `GET /tenants`; by default oldest first.
 */
export async function listTenants(
  context: RequestContext,
  query: ListTenantsInput,
): Promise<ListPage<Tenant>> {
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
  const rows = await Promise.all(page.rows.map((tenant) => withUnconfirmedServices(context, tenant)));
  return { ...page, rows };
}

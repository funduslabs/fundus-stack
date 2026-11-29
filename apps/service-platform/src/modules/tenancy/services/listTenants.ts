import type { SortField } from "../../../http/jsonApi/interfaces/SortField.ts";
import { parseFilters } from "../../../http/jsonApi/parseFilters.ts";
import { parsePageParameters } from "../../../http/jsonApi/parsePageParameters.ts";
import { parseSort } from "../../../http/jsonApi/parseSort.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListTenantsInput } from "../interfaces/ListTenantsInput.ts";
import type { TenantPage } from "../interfaces/TenantPage.ts";
import { listTenantRows } from "../repositories/listTenantRows.ts";
import { readTenantCursor } from "./readTenantCursor.ts";
import { tenantCursorOf } from "./tenantCursorOf.ts";

/**
 * Lists tenants with the filters, sort and cursor pagination of
 * `GET /tenants`; by default oldest first.
 */
export async function listTenants(context: RequestContext, query: ListTenantsInput): Promise<TenantPage> {
  const requested = parseSort({ value: query.sort, allowed: ["name", "createdAt"] });
  const sort: SortField[] = [
    ...(requested.length > 0 ? requested : [{ field: "createdAt", direction: "ascending" as const }]),
    { field: "id", direction: "ascending" },
  ];
  const page = parsePageParameters(query);
  const filters = parseFilters(query);
  const backwards = page.before !== undefined;
  const decoded = page.before ?? page.after;
  const parameter = backwards ? "page[before]" : "page[after]";
  const rows = await listTenantRows(context, {
    statuses: filters["status"] ?? [],
    slugs: filters["slug"] ?? [],
    ...(filters["search"] === undefined ? {} : { search: filters["search"].join(",") }),
    sort: backwards ? sort.map(reverse) : sort,
    ...(decoded === undefined ? {} : { cursor: readTenantCursor(sort, { values: decoded, parameter }) }),
    limit: page.size + 1,
  });
  const hasMore = rows.length > page.size;
  const tenants = backwards ? rows.slice(0, page.size).toReversed() : rows.slice(0, page.size);
  const first = tenants[0];
  const last = tenants.at(-1);
  const hasNext = backwards || hasMore;
  const hasPrevious = backwards ? hasMore : page.after !== undefined;
  return {
    tenants,
    ...(hasNext && last !== undefined ? { nextCursor: tenantCursorOf(sort, last) } : {}),
    ...(hasPrevious && first !== undefined ? { previousCursor: tenantCursorOf(sort, first) } : {}),
  };
}

/** The same sort field in the other direction, for reading a page backwards. */
function reverse(field: SortField): SortField {
  return { field: field.field, direction: field.direction === "ascending" ? "descending" : "ascending" };
}

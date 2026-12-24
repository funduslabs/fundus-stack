import { and, eq, ilike, inArray, or, type SQL } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantListQuery } from "../interfaces/ITenantListQuery.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";
import { tenantSortColumns } from "./tenantSortColumns.ts";
import { isTenantStatus } from "./isTenantStatus.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";

/**
 * Reads tenants matching the filters in the sort order, starting after the
 * cursor (keyset pagination).
 *
 * @param input - The filters, sort order, cursor and page size.
 * @returns At most `limit` tenants.
 */
export async function listTenantRows(input: ITenantListQuery): Promise<ITenant[]> {
  const { after, orderBy } = sortConditionsOf(input, tenantSortColumns(), ["createdAt"]);
  return useDatabase()
    .select(tenantColumns())
    .from(tenancyTenant)
    .where(and(...filterConditions(input), after))
    .orderBy(...orderBy)
    .limit(input.limit);
}

/** The conditions of `filter[status]`, `filter[slug]`, `filter[isDemo]` and `filter[search]`. */
function filterConditions(input: ITenantListQuery): (SQL | undefined)[] {
  const pattern = input.search === undefined ? undefined : `%${input.search.replace(/[\\%_]/gu, "\\$&")}%`;
  return [
    input.statuses.length > 0
      ? inArray(tenancyTenant.status, input.statuses.filter(isTenantStatus))
      : undefined,
    input.slugs.length > 0 ? inArray(tenancyTenant.slug, [...input.slugs]) : undefined,
    input.isDemo === undefined ? undefined : eq(tenancyTenant.isDemo, input.isDemo),
    pattern === undefined
      ? undefined
      : or(ilike(tenancyTenant.name, pattern), ilike(tenancyTenant.slug, pattern)),
  ];
}

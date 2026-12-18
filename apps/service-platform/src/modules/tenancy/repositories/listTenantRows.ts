import { and, asc, desc, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import type { DatabaseContext } from "../../../interfaces/DatabaseContext.ts";
import { keysetCondition } from "../../../repositories/keysetCondition.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { TenantListQuery } from "../interfaces/TenantListQuery.ts";
import type { TenantSortField } from "../interfaces/TenantSortField.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";
import { tenantSortColumns } from "./tenantSortColumns.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";

/**
 * Reads tenants matching the filters in the sort order, starting after the
 * cursor (keyset pagination).
 */
export async function listTenantRows(context: DatabaseContext, input: TenantListQuery): Promise<Tenant[]> {
  const columns = input.sort.map((field) => tenantSortColumns[field.field as TenantSortField]);
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: columns[index] as SQL,
            direction: field.direction,
            value:
              field.field === "createdAt"
                ? sql`${input.cursor?.[index]}::timestamptz`
                : input.cursor?.[index],
          })),
        );
  return useDatabase()
    .select(tenantColumns)
    .from(tenancyTenant)
    .where(and(...filterConditions(input), after))
    .orderBy(
      ...input.sort.map((field, index) =>
        (field.direction === "ascending" ? asc : desc)(columns[index] as SQL),
      ),
    )
    .limit(input.limit);
}

/** The conditions of `filter[status]`, `filter[slug]` and `filter[search]`. */
function filterConditions(input: TenantListQuery): (SQL | undefined)[] {
  const pattern = input.search === undefined ? undefined : `%${input.search.replace(/[\\%_]/gu, "\\$&")}%`;
  return [
    input.statuses.length > 0
      ? inArray(tenancyTenant.status, input.statuses as Tenant["status"][])
      : undefined,
    input.slugs.length > 0 ? inArray(tenancyTenant.slug, [...input.slugs]) : undefined,
    pattern === undefined
      ? undefined
      : or(ilike(tenancyTenant.name, pattern), ilike(tenancyTenant.slug, pattern)),
  ];
}

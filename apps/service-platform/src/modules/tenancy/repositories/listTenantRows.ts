import { and, asc, desc, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../repositories/keysetCondition.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantListQuery } from "../interfaces/ITenantListQuery.ts";
import type { ITenantSortField } from "../interfaces/ITenantSortField.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";
import { tenantSortColumns } from "./tenantSortColumns.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";

/**
 * Reads tenants matching the filters in the sort order, starting after the
 * cursor (keyset pagination).
 */
export async function listTenantRows(input: ITenantListQuery): Promise<ITenant[]> {
  const columns = input.sort.map((field) => tenantSortColumns()[field.field as ITenantSortField]);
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
    .select(tenantColumns())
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
function filterConditions(input: ITenantListQuery): (SQL | undefined)[] {
  const pattern = input.search === undefined ? undefined : `%${input.search.replace(/[\\%_]/gu, "\\$&")}%`;
  return [
    input.statuses.length > 0
      ? inArray(tenancyTenant.status, input.statuses as ITenant["status"][])
      : undefined,
    input.slugs.length > 0 ? inArray(tenancyTenant.slug, [...input.slugs]) : undefined,
    pattern === undefined
      ? undefined
      : or(ilike(tenancyTenant.name, pattern), ilike(tenancyTenant.slug, pattern)),
  ];
}

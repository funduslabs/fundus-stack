import { sql, type SQL } from "drizzle-orm";
import type { TenantSortField } from "../interfaces/TenantSortField.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";

/**
 * The sort expressions of tenants. Timestamps are compared in
 * milliseconds, the precision of cursors.
 *
 * @returns The expressions by field.
 */
export function tenantSortColumns(): Readonly<Record<TenantSortField, SQL>> {
  return {
    name: sql`${tenancyTenant.name}`,
    createdAt: sql`date_trunc('milliseconds', ${tenancyTenant.createdAt})`,
    id: sql`${tenancyTenant.id}::text`,
  };
}

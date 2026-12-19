import { sql, type SQL } from "drizzle-orm";
import type { ITenantSortField } from "../interfaces/ITenantSortField.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";

/**
 * The sort expressions of tenants. Timestamps are compared in
 * milliseconds, the precision of cursors.
 *
 * @returns The expressions by field.
 */
export function tenantSortColumns(): Readonly<Record<ITenantSortField, SQL>> {
  return {
    name: sql`${tenancyTenant.name}`,
    createdAt: sql`date_trunc('milliseconds', ${tenancyTenant.createdAt})`,
    id: sql`${tenancyTenant.id}::text`,
  };
}

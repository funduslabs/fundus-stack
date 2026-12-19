import { type SQL, sql } from "drizzle-orm";

/**
 * The SQL condition that the tenant a row belongs to is `active`, for the
 * claim queries of background workers that work across tenants: rows of a
 * tenant that is suspended or still being set up are left alone until it is
 * active. `tenantIdColumn` is the qualified column of the row's tenant (a
 * constant of the caller, never user input).
 *
 * @param tenantIdColumn - The qualified column that holds the row's tenant, inserted into the SQL as is.
 * @returns The `exists` condition to add to the claim query.
 */
export function activeTenantCondition(tenantIdColumn: string): SQL {
  return sql`exists (
    select 1 from platform.tenancy_tenant
    where tenancy_tenant.id = ${sql.raw(tenantIdColumn)} and tenancy_tenant.status = 'active')`;
}

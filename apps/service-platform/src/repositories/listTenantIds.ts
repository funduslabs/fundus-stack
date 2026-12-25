import { tenancyTenant } from "../tables/tenancyTenant.ts";
import type { IPlatformDatabase } from "../interfaces/IPlatformDatabase.ts";

/**
 * The ids of every tenant, in any state, for work the platform does for
 * all of them at its start (`tenancy_tenant` has no row-level security).
 *
 * @param database - The pool, or the connection of a job, to read with.
 * @returns The ids of all tenants, in no particular order.
 */
export async function listTenantIds(database: IPlatformDatabase): Promise<string[]> {
  const rows = await database.select({ id: tenancyTenant.id }).from(tenancyTenant);
  return rows.map((row) => row.id);
}

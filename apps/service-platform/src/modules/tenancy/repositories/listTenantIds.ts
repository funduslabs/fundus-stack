import type { DatabaseContext } from "../../../shared/database/interfaces/DatabaseContext.ts";
import { tenancyTenant } from "../tables/tenancyTenant.ts";

/**
 * The ids of every tenant, in any state, for work the platform does for
 * all of them at its start (`tenancy_tenant` has no row-level security).
 */
export async function listTenantIds(context: DatabaseContext): Promise<string[]> {
  const rows = await context.database.select({ id: tenancyTenant.id }).from(tenancyTenant);
  return rows.map((row) => row.id);
}

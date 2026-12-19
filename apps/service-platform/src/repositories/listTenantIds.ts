import { tenancyTenant } from "../tables/tenancyTenant.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * The ids of every tenant, in any state, for work the platform does for
 * all of them at its start (`tenancy_tenant` has no row-level security).
 *
 * @returns The ids of all tenants, in no particular order.
 */
export async function listTenantIds(): Promise<string[]> {
  const rows = await useDatabase().select({ id: tenancyTenant.id }).from(tenancyTenant);
  return rows.map((row) => row.id);
}

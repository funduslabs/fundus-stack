import { eq } from "drizzle-orm";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";

/**
 * The ids of the tenants whose final deletion an operator started
 * (`tenancy_tenant` has no row-level security).
 *
 * @returns The ids of the tenants with the status `being_deleted`.
 */
export async function listTenantIdsBeingDeleted(): Promise<string[]> {
  const rows = await useDatabase()
    .select({ id: tenancyTenant.id })
    .from(tenancyTenant)
    .where(eq(tenancyTenant.status, "being_deleted"));
  return rows.map((row) => row.id);
}

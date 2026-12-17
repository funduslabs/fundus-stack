import { eq } from "drizzle-orm";
import type { DatabaseContext } from "../../../shared/database/interfaces/DatabaseContext.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";

/**
 * The ids of the tenants whose final deletion an operator started
 * (`tenancy_tenant` has no row-level security).
 */
export async function listTenantIdsBeingDeleted(context: DatabaseContext): Promise<string[]> {
  const rows = await context.database
    .select({ id: tenancyTenant.id })
    .from(tenancyTenant)
    .where(eq(tenancyTenant.status, "being_deleted"));
  return rows.map((row) => row.id);
}

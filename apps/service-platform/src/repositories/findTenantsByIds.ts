import { inArray } from "drizzle-orm";
import type { ITenant } from "../interfaces/ITenant.ts";
import { tenancyTenant } from "../tables/tenancyTenant.ts";
import { tenantColumns } from "./tenantColumns.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Finds tenants by their ids (operators; `tenancy_tenant` has no row-level security).
 *
 * @param tenantIds - The ids of the tenants.
 * @returns The tenants that exist, in no particular order.
 */
export async function findTenantsByIds(tenantIds: readonly string[]): Promise<ITenant[]> {
  if (tenantIds.length === 0) return [];
  return useDatabase()
    .select(tenantColumns())
    .from(tenancyTenant)
    .where(inArray(tenancyTenant.id, [...tenantIds]));
}

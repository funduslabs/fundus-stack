import { inArray } from "drizzle-orm";
import type { IPlatformDatabase } from "../interfaces/IPlatformDatabase.ts";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";
import type { ITenant } from "../interfaces/ITenant.ts";
import { tenancyTenant } from "../tables/tenancyTenant.ts";
import { tenantColumns } from "./tenantColumns.ts";

/**
 * Finds tenants by their ids (operators; `tenancy_tenant` has no row-level security).
 *
 * @param database - The pool or an open transaction to read with.
 * @param tenantIds - The ids of the tenants.
 * @returns The tenants that exist, in no particular order.
 */
export async function findTenantsByIds(
  database: IPlatformDatabase | IPlatformTransaction,
  tenantIds: readonly string[],
): Promise<ITenant[]> {
  if (tenantIds.length === 0) return [];
  return database
    .select(tenantColumns())
    .from(tenancyTenant)
    .where(inArray(tenancyTenant.id, [...tenantIds]));
}

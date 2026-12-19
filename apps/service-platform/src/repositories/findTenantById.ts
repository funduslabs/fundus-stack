import { eq } from "drizzle-orm";
import type { ITenant } from "../interfaces/ITenant.ts";
import type { ITenantId } from "../interfaces/ITenantId.ts";
import { tenancyTenant } from "../tables/tenancyTenant.ts";
import { tenantColumns } from "./tenantColumns.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Finds a tenant by id (operators; `tenancy_tenant` has no row-level security).
 */
export async function findTenantById(input: ITenantId): Promise<ITenant | undefined> {
  const [tenant] = await useDatabase()
    .select(tenantColumns())
    .from(tenancyTenant)
    .where(eq(tenancyTenant.id, input.tenantId))
    .limit(1);
  return tenant;
}

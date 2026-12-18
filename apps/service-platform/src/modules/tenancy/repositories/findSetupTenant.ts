import { eq } from "drizzle-orm";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";

/**
 * Finds the tenant that `platform.setup` created (`tenancy_tenant` has no
 * row-level security).
 */
export async function findSetupTenant(): Promise<Tenant | undefined> {
  const [tenant] = await useDatabase()
    .select(tenantColumns())
    .from(tenancyTenant)
    .where(eq(tenancyTenant.fromSetup, true))
    .limit(1);
  return tenant;
}

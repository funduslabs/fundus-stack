import { eq } from "drizzle-orm";
import type { DatabaseContext } from "../../../shared/database/interfaces/DatabaseContext.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";

/**
 * Finds the tenant that `platform.setup` created (`tenancy_tenant` has no
 * row-level security).
 */
export async function findSetupTenant(context: DatabaseContext): Promise<Tenant | undefined> {
  const [tenant] = await context.database
    .select(tenantColumns)
    .from(tenancyTenant)
    .where(eq(tenancyTenant.fromSetup, true))
    .limit(1);
  return tenant;
}

import { eq } from "drizzle-orm";
import type { DatabaseContext } from "../../../shared/database/interfaces/DatabaseContext.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";

/**
 * Finds a tenant by its slug (`tenancy_tenant` has no row-level security).
 */
export async function findTenantBySlug(context: DatabaseContext, slug: string): Promise<Tenant | undefined> {
  const [tenant] = await context.database
    .select(tenantColumns)
    .from(tenancyTenant)
    .where(eq(tenancyTenant.slug, slug))
    .limit(1);
  return tenant;
}

import { eq } from "drizzle-orm";
import type { DatabaseContext } from "../../../shared/database/interfaces/DatabaseContext.ts";
import type { FindTenantBySlugInput } from "../interfaces/FindTenantBySlugInput.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import { tenancyTenant } from "../tables/tenancyTenant.ts";
import { tenantColumns } from "./tenantColumns.ts";

/**
 * Finds the tenant of a tenant host by its slug, before any tenant is
 * known (`tenancy_tenant` has no row-level security).
 */
export async function findTenantBySlug(
  context: DatabaseContext,
  input: FindTenantBySlugInput,
): Promise<Tenant | undefined> {
  const [tenant] = await context.database
    .select(tenantColumns)
    .from(tenancyTenant)
    .where(eq(tenancyTenant.slug, input.slug))
    .limit(1);
  return tenant;
}

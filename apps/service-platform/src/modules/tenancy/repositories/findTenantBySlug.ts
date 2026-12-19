import { eq } from "drizzle-orm";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";

/**
 * Finds a tenant by its slug (`tenancy_tenant` has no row-level security).
 *
 * @param slug - The slug of the organization, as in its address.
 * @returns The tenant, or `undefined` when no tenant has that slug.
 */
export async function findTenantBySlug(slug: string): Promise<ITenant | undefined> {
  const [tenant] = await useDatabase()
    .select(tenantColumns())
    .from(tenancyTenant)
    .where(eq(tenancyTenant.slug, slug))
    .limit(1);
  return tenant;
}

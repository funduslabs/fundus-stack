import { eq } from "drizzle-orm";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";

/**
 * Finds the tenant that `platform.setup` created (`tenancy_tenant` has no
 * row-level security).
 *
 * @returns The tenant, or `undefined` when the setup created none or it was deleted.
 */
export async function findSetupTenant(): Promise<ITenant | undefined> {
  const [tenant] = await useDatabase()
    .select(tenantColumns())
    .from(tenancyTenant)
    .where(eq(tenancyTenant.isFromSetup, true))
    .limit(1);
  return tenant;
}

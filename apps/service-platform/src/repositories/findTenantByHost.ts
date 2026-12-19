import { eq } from "drizzle-orm";
import type { IFindTenantByHostArgs } from "../interfaces/IFindTenantByHostArgs.ts";
import type { ITenant } from "../interfaces/ITenant.ts";
import { tenancyTenant } from "../tables/tenancyTenant.ts";
import { tenantColumns } from "./tenantColumns.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Finds the tenant whose stored address is the host of a request, before
 * any tenant is known (`tenancy_tenant` has no row-level security). The
 * gateway uses this lookup to find the tenant of a request.
 *
 * @param input - The host of the request.
 * @returns The tenant, or `undefined` when no tenant has that address.
 */
export async function findTenantByHost(input: IFindTenantByHostArgs): Promise<ITenant | undefined> {
  const [tenant] = await useDatabase()
    .select(tenantColumns())
    .from(tenancyTenant)
    .where(eq(tenancyTenant.host, input.host))
    .limit(1);
  return tenant;
}

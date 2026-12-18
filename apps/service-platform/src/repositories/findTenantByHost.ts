import { eq } from "drizzle-orm";
import type { DatabaseContext } from "../interfaces/DatabaseContext.ts";
import type { FindTenantByHostInput } from "../interfaces/FindTenantByHostInput.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import { tenancyTenant } from "../tables/tenancyTenant.ts";
import { tenantColumns } from "./tenantColumns.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Finds the tenant whose stored address is the host of a request, before
 * any tenant is known (`tenancy_tenant` has no row-level security). The
 * gateway uses this lookup to find the tenant of a request.
 */
export async function findTenantByHost(
  context: DatabaseContext,
  input: FindTenantByHostInput,
): Promise<Tenant | undefined> {
  const [tenant] = await useDatabase()
    .select(tenantColumns)
    .from(tenancyTenant)
    .where(eq(tenancyTenant.host, input.host))
    .limit(1);
  return tenant;
}

import { eq } from "drizzle-orm";
import type { DatabaseContext } from "../interfaces/DatabaseContext.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import type { TenantIdInput } from "../interfaces/TenantIdInput.ts";
import { tenancyTenant } from "../tables/tenancyTenant.ts";
import { tenantColumns } from "./tenantColumns.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Finds a tenant by id (operators; `tenancy_tenant` has no row-level security).
 */
export async function findTenantById(
  context: DatabaseContext,
  input: TenantIdInput,
): Promise<Tenant | undefined> {
  const [tenant] = await useDatabase()
    .select(tenantColumns)
    .from(tenancyTenant)
    .where(eq(tenancyTenant.id, input.tenantId))
    .limit(1);
  return tenant;
}

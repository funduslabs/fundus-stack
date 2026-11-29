import { asc } from "drizzle-orm";
import type { DatabaseContext } from "../../../shared/database/interfaces/DatabaseContext.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import { tenancyTenant } from "../tables/tenancyTenant.ts";
import { tenantColumns } from "./tenantColumns.ts";

/**
 * Finds the one tenant of a `single` mode installation, if the installer
 * created it already.
 */
export async function findSingleTenant(context: DatabaseContext): Promise<Tenant | undefined> {
  const [tenant] = await context.database
    .select(tenantColumns)
    .from(tenancyTenant)
    .orderBy(asc(tenancyTenant.createdAt))
    .limit(1);
  return tenant;
}

import { desc } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import { tenancyTenant } from "../tables/tenancyTenant.ts";

/**
 * What the installation holds for `platform.setup` (`tenancy_tenant` has no
 * row-level security): no tenant (`free`), the tenant of the section
 * (`created`), or only tenants the section did not create (`occupied`).
 */
export async function readSetupState(
  transaction: TenantTransaction,
): Promise<"free" | "created" | "occupied"> {
  const [first] = await transaction.database
    .select({ fromSetup: tenancyTenant.fromSetup })
    .from(tenancyTenant)
    .orderBy(desc(tenancyTenant.fromSetup))
    .limit(1);
  if (first === undefined) return "free";
  return first.fromSetup ? "created" : "occupied";
}

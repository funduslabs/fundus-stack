import { desc } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { tenancyDeletionMarker } from "../tables/tenancyDeletionMarker.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";

/**
 * What the installation holds for `platform.setup` (`tenancy_tenant` has no
 * row-level security): no tenant ever (`free`), the tenant of the section
 * (`created`), only tenants the section did not create (`occupied`), or no
 * tenant after one was deleted (`deleted`).
 *
 * @param transaction - The transaction of the setup, which reads every tenant.
 * @returns The state of the setup.
 */
export async function readSetupState(
  transaction: ITenantTransaction,
): Promise<"free" | "created" | "occupied" | "deleted"> {
  const [first] = await transaction.database
    .select({ fromSetup: tenancyTenant.isFromSetup })
    .from(tenancyTenant)
    .orderBy(desc(tenancyTenant.isFromSetup))
    .limit(1);
  if (first === undefined) {
    const [marker] = await transaction.database
      .select({ deletedAt: tenancyDeletionMarker.deletedAt })
      .from(tenancyDeletionMarker)
      .limit(1);
    return marker === undefined ? "free" : "deleted";
  }
  return first.fromSetup ? "created" : "occupied";
}

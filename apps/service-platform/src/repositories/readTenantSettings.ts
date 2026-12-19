import { eq } from "drizzle-orm";
import type { ITenantSettings } from "../interfaces/ITenantSettings.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { tenancyTenant } from "../tables/tenancyTenant.ts";

/**
 * Reads the settings of the transaction's tenant as last committed, without
 * a lock.
 *
 * @param transaction - The transaction of the tenant.
 * @returns The settings, or `undefined` when the tenant no longer exists.
 */
export async function readTenantSettings(
  transaction: ITenantTransaction,
): Promise<ITenantSettings | undefined> {
  const [tenant] = await transaction.database
    .select({ settings: tenancyTenant.settings })
    .from(tenancyTenant)
    .where(eq(tenancyTenant.id, transaction.tenantId))
    .limit(1);
  return tenant?.settings;
}

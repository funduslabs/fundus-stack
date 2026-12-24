import { eq } from "drizzle-orm";
import type { ITenant } from "../interfaces/ITenant.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { tenancyTenant } from "../tables/tenancyTenant.ts";
import { tenantColumns } from "./tenantColumns.ts";

/**
 * Reads the transaction's tenant and keeps it from being changed until the
 * transaction ends, without keeping others from reading it the same way: what
 * depends on the tenant, such as the phase of a demo, still holds at the
 * commit.
 *
 * @param transaction - The transaction of the tenant, which holds the share lock.
 * @returns The tenant, or `undefined` when it does not exist.
 */
export async function shareTenant(transaction: ITenantTransaction): Promise<ITenant | undefined> {
  const [tenant] = await transaction.database
    .select(tenantColumns())
    .from(tenancyTenant)
    .where(eq(tenancyTenant.id, transaction.tenantId))
    .limit(1)
    .for("share");
  return tenant;
}

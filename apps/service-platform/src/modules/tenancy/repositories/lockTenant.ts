import { eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";

/**
 * Reads the transaction's tenant and locks it until the transaction ends,
 * so a change compares and writes the same version (`If-Match`).
 */
export async function lockTenant(transaction: ITenantTransaction): Promise<ITenant | undefined> {
  const [tenant] = await transaction.database
    .select(tenantColumns())
    .from(tenancyTenant)
    .where(eq(tenancyTenant.id, transaction.tenantId))
    .limit(1)
    .for("update");
  return tenant;
}

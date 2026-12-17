import { eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";

/**
 * Reads the transaction's tenant and locks it until the transaction ends,
 * so a change compares and writes the same version (`If-Match`).
 */
export async function lockTenant(transaction: TenantTransaction): Promise<Tenant | undefined> {
  const [tenant] = await transaction.database
    .select(tenantColumns)
    .from(tenancyTenant)
    .where(eq(tenancyTenant.id, transaction.tenantId))
    .limit(1)
    .for("update");
  return tenant;
}

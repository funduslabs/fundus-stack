import { eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { UpdateTenantInput } from "../interfaces/UpdateTenantInput.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";

/**
 * Changes a tenant, sets `updatedAt` and returns it as stored.
 */
export async function updateTenantRow(
  transaction: TenantTransaction,
  input: UpdateTenantInput,
): Promise<Tenant> {
  const [tenant] = await transaction.database
    .update(tenancyTenant)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(eq(tenancyTenant.id, input.tenantId))
    .returning(tenantColumns);
  if (tenant === undefined) throw new Error(`Tenant ${input.tenantId} was not found for the update.`);
  return tenant;
}

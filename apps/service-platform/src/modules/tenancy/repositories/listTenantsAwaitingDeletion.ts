import { asc, inArray } from "drizzle-orm";
import type { DatabaseContext } from "../../../shared/database/interfaces/DatabaseContext.ts";
import type { TenantAwaitingDeletion } from "../interfaces/TenantAwaitingDeletion.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";

/**
 * The tenants that are marked for deletion or being deleted, by slug
 * (`tenancy_tenant` has no row-level security).
 */
export async function listTenantsAwaitingDeletion(
  context: DatabaseContext,
): Promise<TenantAwaitingDeletion[]> {
  const rows = await context.database
    .select({
      id: tenancyTenant.id,
      slug: tenancyTenant.slug,
      name: tenancyTenant.name,
      status: tenancyTenant.status,
      markedForDeletionAt: tenancyTenant.markedForDeletionAt,
      deletionRemindedAt: tenancyTenant.deletionRemindedAt,
    })
    .from(tenancyTenant)
    .where(inArray(tenancyTenant.status, ["deletion_due", "being_deleted"]))
    .orderBy(asc(tenancyTenant.slug));
  return rows.map((row) => ({
    ...row,
    status: row.status === "being_deleted" ? "being_deleted" : "deletion_due",
  }));
}

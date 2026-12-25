import { and, asc, eq, inArray } from "drizzle-orm";
import type { ITenantAwaitingDeletion } from "../interfaces/ITenantAwaitingDeletion.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";

/**
 * The tenants that are marked for deletion or being deleted, by slug
 * (`tenancy_tenant` has no row-level security).
 *
 * @param input - Whether demos are left out.
 * @returns The tenants with their status and when they were marked and last reminded of.
 */
export async function listTenantsAwaitingDeletion(input: {
  readonly shouldLeaveOutDemos: boolean;
}): Promise<ITenantAwaitingDeletion[]> {
  const rows = await useDatabase()
    .select({
      id: tenancyTenant.id,
      slug: tenancyTenant.slug,
      name: tenancyTenant.name,
      status: tenancyTenant.status,
      markedForDeletionAt: tenancyTenant.markedForDeletionAt,
      deletionRemindedAt: tenancyTenant.deletionRemindedAt,
    })
    .from(tenancyTenant)
    .where(
      and(
        inArray(tenancyTenant.status, ["deletion_due", "being_deleted"]),
        input.shouldLeaveOutDemos ? eq(tenancyTenant.isDemo, false) : undefined,
      ),
    )
    .orderBy(asc(tenancyTenant.slug));
  return rows.map((row) => ({
    ...row,
    status: row.status === "being_deleted" ? "being_deleted" : "deletion_due",
  }));
}

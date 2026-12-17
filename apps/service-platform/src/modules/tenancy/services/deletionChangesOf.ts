import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { TenantChanges } from "../interfaces/TenantChanges.ts";

/**
 * What a change of the status changes besides it: the mark for deletion, set
 * with `deletion_due` and cleared when the deletion is cancelled, and when
 * `platform.tenant.purge_due` is emitted.
 */
export function deletionChangesOf(tenant: Tenant, changes: TenantChanges): TenantChanges {
  if (changes.status === "deletion_due") return { markedForDeletionAt: new Date(), deletionRemindedAt: null };
  if (changes.status === "being_deleted") return { purgeDueAt: new Date() };
  if (changes.status === "suspended" && tenant.status === "deletion_due") {
    return { markedForDeletionAt: null };
  }
  return {};
}

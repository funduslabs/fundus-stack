import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantChanges } from "../interfaces/ITenantChanges.ts";

/**
 * What a change of the status changes besides it: the mark for deletion, set
 * with `deletion_due` and cleared when the deletion is cancelled, and when
 * `platform.tenant.purge_due` is emitted.
 */
export function deletionChangesOf(tenant: ITenant, changes: ITenantChanges): ITenantChanges {
  if (changes.status === "deletion_due") return { markedForDeletionAt: new Date(), deletionRemindedAt: null };
  if (changes.status === "being_deleted") return { purgeDueAt: new Date() };
  if (changes.status === "suspended" && tenant.status === "deletion_due") {
    return { markedForDeletionAt: null };
  }
  return {};
}

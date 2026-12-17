import type { TenantProductDeletion } from "../../../interfaces/TenantProductDeletion.ts";
import type { DeletionReminderItem } from "./DeletionReminderItem.ts";

/** Everything that waits to be deleted, with what to record as reminded. */
export interface WaitingDeletions {
  /** The lines of the reminder. */
  readonly items: readonly DeletionReminderItem[];
  /** The tenants listed. */
  readonly tenantIds: readonly string[];
  /** The products listed. */
  readonly products: readonly TenantProductDeletion[];
}

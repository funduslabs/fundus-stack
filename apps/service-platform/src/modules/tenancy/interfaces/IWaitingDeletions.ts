import type { ITenantProductDeletion } from "../../../interfaces/ITenantProductDeletion.ts";
import type { IDeletionReminderItem } from "./IDeletionReminderItem.ts";

/** Everything that waits to be deleted, with what to record as reminded. */
export interface IWaitingDeletions {
  /** The lines of the reminder. */
  readonly items: readonly IDeletionReminderItem[];
  /** The tenants listed. */
  readonly tenantIds: readonly string[];
  /** The products listed. */
  readonly products: readonly ITenantProductDeletion[];
}

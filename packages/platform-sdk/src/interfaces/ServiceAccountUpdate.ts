import type { ServiceAccount } from "./ServiceAccount.ts";
import type { ServiceAccountChanges } from "./ServiceAccountChanges.ts";

/** What `serviceAccounts.update` takes. */
export interface ServiceAccountUpdate {
  /**
   * The account as the caller last read it. Any change since then refuses
   * the update with `412` instead of overwriting it.
   */
  readonly serviceAccount: ServiceAccount;
  /** The attributes to change. */
  readonly changes: ServiceAccountChanges;
}

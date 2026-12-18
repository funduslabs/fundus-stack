import type { IServiceAccount } from "./IServiceAccount.ts";
import type { IServiceAccountChanges } from "./IServiceAccountChanges.ts";

/** What `serviceAccounts.update` takes. */
export interface IServiceAccountUpdate {
  /**
   * The account as the caller last read it. Any change since then refuses
   * the update with `412` instead of overwriting it.
   */
  readonly serviceAccount: IServiceAccount;
  /** The attributes to change. */
  readonly changes: IServiceAccountChanges;
}

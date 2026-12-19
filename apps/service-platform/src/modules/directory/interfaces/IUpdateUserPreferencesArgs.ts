import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUserPreferences } from "./IUserPreferences.ts";

/**
 * A user's change of their own preferences, in the open transaction of
 * their realm.
 */
export interface IUpdateUserPreferencesArgs {
  /** The transaction. */
  readonly transaction: ITenantTransaction;
  /** Id of the user, the caller's own. */
  readonly userId: string;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
  /** What changes. */
  readonly preferences: IUserPreferences;
}

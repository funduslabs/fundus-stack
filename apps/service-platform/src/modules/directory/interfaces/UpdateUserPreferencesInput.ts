import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { UserPreferences } from "./UserPreferences.ts";

/**
 * A user's change of their own preferences, in the open transaction of
 * their realm.
 */
export interface UpdateUserPreferencesInput {
  /** The transaction. */
  readonly transaction: TenantTransaction;
  /** Id of the user, the caller's own. */
  readonly userId: string;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
  /** What changes. */
  readonly preferences: UserPreferences;
}

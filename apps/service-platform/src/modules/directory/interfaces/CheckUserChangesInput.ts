import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { User } from "../../../interfaces/User.ts";
import type { UserChanges } from "./UserChanges.ts";

/**
 * Input of `checkUserChanges`.
 */
export interface CheckUserChangesInput {
  /** The transaction of the change. */
  readonly transaction: TenantTransaction;
  /** The user as stored, locked. */
  readonly user: User;
  /** What the change sets. */
  readonly changes: UserChanges;
}

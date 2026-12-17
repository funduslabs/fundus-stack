import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { User } from "../../../interfaces/User.ts";
import type { UserChanges } from "./UserChanges.ts";

/**
 * A stored change of a user whose events to emit.
 */
export interface UserChangeEventsInput {
  /** The transaction of the change. */
  readonly transaction: TenantTransaction;
  /** The user after the change. */
  readonly user: User;
  /** What changed. */
  readonly changes: UserChanges;
}

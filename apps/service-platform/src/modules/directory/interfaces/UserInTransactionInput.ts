import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { User } from "../../../interfaces/User.ts";

/**
 * A user and the open transaction of its tenant.
 */
export interface UserInTransactionInput {
  /** The transaction. */
  readonly transaction: TenantTransaction;
  /** The user as stored. */
  readonly user: User;
}

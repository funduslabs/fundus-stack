import type { TenantTransaction } from "../../../shared/database/index.ts";

/**
 * A user inside an open transaction of its tenant.
 */
export interface UserInTransactionInput {
  /** The open transaction. */
  readonly transaction: TenantTransaction;
  /** Id of the user, `usr_…`. */
  readonly userId: string;
}

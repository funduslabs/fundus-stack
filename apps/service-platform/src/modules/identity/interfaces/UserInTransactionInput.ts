import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * A user inside an open transaction of its tenant.
 */
export interface UserInTransactionInput {
  /** The open transaction. */
  readonly transaction: TenantTransaction;
  /** Id of the user. */
  readonly userId: string;
}
